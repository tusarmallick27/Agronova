import crypto from "crypto";
import fs from "fs";
import path from "path";
import { cookies } from "next/headers";
import type {
  AppDashboardPayload,
  CropAnalysisResult,
  CropRecord,
  EquipmentItem,
  Farm,
  FarmerProfile,
  FarmTask,
  FieldPlot,
  IrrigationSchedule,
  NotificationItem,
  SoilTestRecord,
} from "@/types/agronova";
import {
  buildDemoAnalyses,
  buildDemoCrops,
  buildDemoEquipment,
  buildDemoFarm,
  buildDemoFields,
  buildDemoIrrigation,
  buildDemoMoistureSeries,
  buildDemoNotifications,
  buildDemoProfile,
  buildDemoSoilTests,
  buildDemoTasks,
  buildStarterFarmForUser,
  DEMO_FARM_ID,
  DEMO_USER_ID,
} from "./demo-data";
import { calculateFarmHealthBreakdown, evaluateSoilReading } from "./utils";

export const SESSION_COOKIE_NAME = "agronova_session";

interface StoredUser {
  id: string;
  email: string;
  passwordHash: string;
  salt: string;
}

interface ResetTokenRecord {
  token: string;
  email: string;
  expiresAt: number;
}

interface AgronovaDatabase {
  users: StoredUser[];
  profiles: FarmerProfile[];
  farms: Farm[];
  fields: FieldPlot[];
  crops: CropRecord[];
  soilTests: SoilTestRecord[];
  tasks: FarmTask[];
  irrigationSchedules: IrrigationSchedule[];
  equipment: EquipmentItem[];
  analyses: CropAnalysisResult[];
  notifications: NotificationItem[];
  resetTokens: ResetTokenRecord[];
}

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "agronova-db.json");

// Ephemeral fallback secret per process if AGRONOVA_SESSION_SECRET isn't set
const RUNTIME_FALLBACK_SECRET = crypto
  .createHash("sha256")
  .update(process.cwd() + "::agronova-dev-secret-v1")
  .digest("hex");

function getSessionSecret(): string {
  return process.env.AGRONOVA_SESSION_SECRET?.trim() || RUNTIME_FALLBACK_SECRET;
}

function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, usedSalt, 64).toString("hex");
  return { hash: derived, salt: usedSalt };
}

function verifyPassword(password: string, storedHash: string, salt: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, "hex");
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signSessionToken(userId: string): string {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ uid: userId, exp })).toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string | undefined): string | null {
  if (!token || !token.includes(".")) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as {
      uid: string;
      exp: number;
    };
    if (!parsed.uid || parsed.exp < Date.now()) return null;
    return parsed.uid;
  } catch {
    return null;
  }
}

function createInitialDb(): AgronovaDatabase {
  const demoPass = hashPassword("Agronova@2026");
  return {
    users: [
      {
        id: DEMO_USER_ID,
        email: "demo@agronova.in",
        passwordHash: demoPass.hash,
        salt: demoPass.salt,
      },
    ],
    profiles: [buildDemoProfile()],
    farms: [buildDemoFarm()],
    fields: buildDemoFields(),
    crops: buildDemoCrops(),
    soilTests: buildDemoSoilTests(),
    tasks: buildDemoTasks(),
    irrigationSchedules: buildDemoIrrigation(),
    equipment: buildDemoEquipment(),
    analyses: buildDemoAnalyses(),
    notifications: buildDemoNotifications(),
    resetTokens: [],
  };
}

function readDb(): AgronovaDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(raw) as AgronovaDatabase;
  } catch {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

function writeDb(db: AgronovaDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmpFile, DB_FILE);
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function setSessionCookie(userId: string): Promise<void> {
  const cookieStore = await cookies();
  const token = signSessionToken(userId);
  const isHttps =
    process.env.AGRONOVA_COOKIE_SECURE === "true" ||
    (process.env.NEXT_PUBLIC_APP_URL || "").startsWith("https://");
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 7 * 24 * 60 * 60,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function registerFarmer(input: {
  email: string;
  password: string;
  fullName: string;
  location: string;
  farmName: string;
  totalAreaHectares: number;
  primaryCrops: string[];
}): { ok: true; userId: string } | { ok: false; error: string } {
  const email = input.email.trim().toLowerCase();
  if (!email || !input.password || input.password.length < 6) {
    return { ok: false, error: "Valid email and password (min 6 characters) are required." };
  }
  const db = readDb();
  if (db.users.some((u) => u.email === email)) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const userId = `usr_${crypto.randomUUID().slice(0, 12)}`;
  const { hash, salt } = hashPassword(input.password);
  const starter = buildStarterFarmForUser({
    userId,
    fullName: input.fullName.trim() || "Farmer",
    farmName: input.farmName.trim() || "My Agro Farm",
    location: input.location.trim() || "Ludhiana, Punjab",
    totalAreaHectares: Number(input.totalAreaHectares) || 5,
    primaryCrops: input.primaryCrops,
  });

  const profile: FarmerProfile = {
    id: userId,
    email,
    fullName: input.fullName.trim() || "Farmer",
    role: "Farm Owner",
    location: starter.farm.locationName,
    state: starter.state,
    district: starter.district,
    preferredLanguage: "en",
    notificationPrefs: {
      weather: true,
      tasks: true,
      cropHealth: true,
      irrigation: true,
      market: true,
    },
    themePrefs: {
      reducedMotion: false,
      density: "comfortable",
      glassIntensity: "high",
    },
    createdAt: new Date().toISOString(),
  };

  db.users.push({ id: userId, email, passwordHash: hash, salt });
  db.profiles.push(profile);
  db.farms.push(starter.farm);
  db.fields.push(...starter.fields);
  db.crops.push(...starter.crops);
  db.notifications.push({
    id: `ntf_${crypto.randomUUID().slice(0, 8)}`,
    userId,
    farmId: starter.farm.id,
    type: "task",
    title: `Welcome to AGRONOVA, ${profile.fullName}`,
    message: `Your farm "${starter.farm.name}" (${starter.farm.totalAreaHectares} ha) is ready. Record a soil test or customize your fields anytime.`,
    severity: "success",
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  writeDb(db);
  return { ok: true, userId };
}

export function authenticateFarmer(
  emailInput: string,
  password: string
): { ok: true; userId: string } | { ok: false; error: string } {
  const email = emailInput.trim().toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash, user.salt)) {
    return { ok: false, error: "Invalid email or password." };
  }
  return { ok: true, userId: user.id };
}

export function getDemoUserId(): string {
  // Ensure demo account exists in db
  readDb();
  return DEMO_USER_ID;
}

export function createPasswordReset(emailInput: string): {
  ok: true;
  demoResetLink?: string;
} {
  const email = emailInput.trim().toLowerCase();
  const db = readDb();
  const user = db.users.find((u) => u.email === email);
  if (!user) {
    // Do not leak user existence in message, return ok
    return { ok: true };
  }
  const token = crypto.randomBytes(20).toString("hex");
  db.resetTokens = db.resetTokens.filter((t) => t.email !== email && t.expiresAt > Date.now());
  db.resetTokens.push({
    token,
    email,
    expiresAt: Date.now() + 30 * 60 * 1000,
  });
  writeDb(db);
  return {
    ok: true,
    demoResetLink: `/reset-password?token=${token}`,
  };
}

export function resetPasswordWithToken(
  token: string,
  newPassword: string
): { ok: true } | { ok: false; error: string } {
  if (!newPassword || newPassword.length < 6) {
    return { ok: false, error: "Password must be at least 6 characters." };
  }
  const db = readDb();
  const record = db.resetTokens.find((t) => t.token === token && t.expiresAt > Date.now());
  if (!record) {
    return { ok: false, error: "Reset token is invalid or has expired." };
  }
  const user = db.users.find((u) => u.email === record.email);
  if (!user) {
    return { ok: false, error: "Account not found." };
  }
  const { hash, salt } = hashPassword(newPassword);
  user.passwordHash = hash;
  user.salt = salt;
  db.resetTokens = db.resetTokens.filter((t) => t.token !== token);
  writeDb(db);
  return { ok: true };
}

export function getUserFarmId(userId: string): string | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  return farm?.id || null;
}

export function getDashboardPayload(userId: string): AppDashboardPayload | null {
  const db = readDb();
  const profile = db.profiles.find((p) => p.id === userId);
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!profile || !farm) return null;

  const fields = db.fields.filter((f) => f.farmId === farm.id);
  const crops = db.crops.filter((c) => c.farmId === farm.id);
  const soilTests = db.soilTests
    .filter((s) => s.farmId === farm.id)
    .sort((a, b) => new Date(b.testedAt).getTime() - new Date(a.testedAt).getTime());
  const tasks = db.tasks
    .filter((t) => t.farmId === farm.id)
    .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());
  const irrigationSchedules = db.irrigationSchedules.filter((i) => i.farmId === farm.id);
  const equipment = db.equipment.filter((e) => e.farmId === farm.id);
  const analyses = db.analyses
    .filter((a) => a.farmId === farm.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const notifications = db.notifications
    .filter((n) => n.userId === userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const avgMoisture =
    fields.length > 0
      ? Math.round(fields.reduce((acc, f) => acc + f.moisturePct, 0) / fields.length)
      : 55;

  const moistureSeries =
    farm.id === DEMO_FARM_ID
      ? buildDemoMoistureSeries()
      : [
          { date: "T-6d", historicalMoisture: Math.max(30, avgMoisture - 4) },
          { date: "T-4d", historicalMoisture: Math.max(30, avgMoisture - 2) },
          { date: "T-2d", historicalMoisture: Math.min(85, avgMoisture + 2) },
          { date: "Today", historicalMoisture: avgMoisture, currentMoisture: avgMoisture },
        ];

  const healthBreakdown = calculateFarmHealthBreakdown(fields, crops, soilTests);

  return {
    profile,
    farm,
    fields,
    crops,
    soilTests,
    tasks,
    irrigationSchedules,
    equipment,
    analyses,
    notifications,
    moistureSeries,
    healthBreakdown,
    hasMoistureForecastModel: false,
  };
}

// ---------- CRUD Mutations ----------

export function createField(
  userId: string,
  input: Omit<FieldPlot, "id" | "farmId" | "lastMonitoredAt">
): FieldPlot | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;

  const field: FieldPlot = {
    ...input,
    id: `fld_${crypto.randomUUID().slice(0, 8)}`,
    farmId: farm.id,
    lastMonitoredAt: new Date().toISOString(),
    isDemo: false,
  };
  db.fields.push(field);
  farm.totalAreaHectares = Number(
    db.fields
      .filter((f) => f.farmId === farm.id)
      .reduce((s, f) => s + Number(f.areaHectares), 0)
      .toFixed(2)
  );
  writeDb(db);
  return field;
}

export function updateField(
  userId: string,
  fieldId: string,
  patch: Partial<FieldPlot>
): FieldPlot | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const idx = db.fields.findIndex((f) => f.id === fieldId && f.farmId === farm.id);
  if (idx === -1) return null;
  db.fields[idx] = {
    ...db.fields[idx],
    ...patch,
    id: fieldId,
    farmId: farm.id,
    lastMonitoredAt: new Date().toISOString(),
  };
  if (patch.areaHectares !== undefined) {
    farm.totalAreaHectares = Number(
      db.fields
        .filter((f) => f.farmId === farm.id)
        .reduce((s, f) => s + Number(f.areaHectares), 0)
        .toFixed(2)
    );
  }
  writeDb(db);
  return db.fields[idx];
}

export function deleteField(userId: string, fieldId: string): boolean {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return false;
  const before = db.fields.length;
  db.fields = db.fields.filter((f) => !(f.id === fieldId && f.farmId === farm.id));
  if (db.fields.length === before) return false;
  writeDb(db);
  return true;
}

export function createCrop(
  userId: string,
  input: Omit<CropRecord, "id" | "farmId">
): CropRecord | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const field = input.fieldId
    ? db.fields.find((f) => f.id === input.fieldId && f.farmId === farm.id)
    : undefined;
  const crop: CropRecord = {
    ...input,
    id: `crp_${crypto.randomUUID().slice(0, 8)}`,
    farmId: farm.id,
    fieldName: field?.name || input.fieldName,
    isDemo: false,
  };
  db.crops.push(crop);
  writeDb(db);
  return crop;
}

export function updateCrop(
  userId: string,
  cropId: string,
  patch: Partial<CropRecord>
): CropRecord | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const idx = db.crops.findIndex((c) => c.id === cropId && c.farmId === farm.id);
  if (idx === -1) return null;
  db.crops[idx] = { ...db.crops[idx], ...patch, id: cropId, farmId: farm.id };
  writeDb(db);
  return db.crops[idx];
}

export function deleteCrop(userId: string, cropId: string): boolean {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return false;
  const before = db.crops.length;
  db.crops = db.crops.filter((c) => !(c.id === cropId && c.farmId === farm.id));
  if (db.crops.length === before) return false;
  writeDb(db);
  return true;
}

export function createSoilTest(
  userId: string,
  input: {
    fieldId?: string;
    nitrogenKgHa: number;
    phosphorusKgHa: number;
    potassiumKgHa: number;
    ph: number;
    organicMatterPct: number;
    moisturePct: number;
    source?: "manual_entry" | "lab_report";
  }
): SoilTestRecord | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const field = input.fieldId
    ? db.fields.find((f) => f.id === input.fieldId && f.farmId === farm.id)
    : undefined;
  const evalResult = evaluateSoilReading(input);
  const record: SoilTestRecord = {
    id: `soil_${crypto.randomUUID().slice(0, 8)}`,
    farmId: farm.id,
    fieldId: field?.id,
    fieldName: field?.name || "Whole Farm Composite",
    nitrogenKgHa: input.nitrogenKgHa,
    phosphorusKgHa: input.phosphorusKgHa,
    potassiumKgHa: input.potassiumKgHa,
    ph: input.ph,
    organicMatterPct: input.organicMatterPct,
    moisturePct: input.moisturePct,
    classification: evalResult.classification,
    recommendations: evalResult.recommendations,
    source: input.source || "manual_entry",
    testedAt: new Date().toISOString(),
  };
  db.soilTests.unshift(record);
  if (field) {
    field.moisturePct = input.moisturePct;
    field.lastMonitoredAt = new Date().toISOString();
  }
  writeDb(db);
  return record;
}

export function createTask(
  userId: string,
  input: Omit<FarmTask, "id" | "farmId">
): FarmTask | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const field = input.fieldId
    ? db.fields.find((f) => f.id === input.fieldId && f.farmId === farm.id)
    : undefined;
  const task: FarmTask = {
    ...input,
    id: `tsk_${crypto.randomUUID().slice(0, 8)}`,
    farmId: farm.id,
    fieldName: field?.name || input.fieldName,
  };
  db.tasks.push(task);
  writeDb(db);
  return task;
}

export function updateTask(
  userId: string,
  taskId: string,
  patch: Partial<FarmTask>
): FarmTask | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const idx = db.tasks.findIndex((t) => t.id === taskId && t.farmId === farm.id);
  if (idx === -1) return null;
  db.tasks[idx] = { ...db.tasks[idx], ...patch, id: taskId, farmId: farm.id };
  writeDb(db);
  return db.tasks[idx];
}

export function deleteTask(userId: string, taskId: string): boolean {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return false;
  const before = db.tasks.length;
  db.tasks = db.tasks.filter((t) => !(t.id === taskId && t.farmId === farm.id));
  if (db.tasks.length === before) return false;
  writeDb(db);
  return true;
}

export function createIrrigation(
  userId: string,
  input: Omit<IrrigationSchedule, "id" | "farmId">
): IrrigationSchedule | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const item: IrrigationSchedule = {
    ...input,
    id: `irr_${crypto.randomUUID().slice(0, 8)}`,
    farmId: farm.id,
  };
  db.irrigationSchedules.push(item);
  writeDb(db);
  return item;
}

export function updateIrrigation(
  userId: string,
  id: string,
  patch: Partial<IrrigationSchedule>
): IrrigationSchedule | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const idx = db.irrigationSchedules.findIndex((i) => i.id === id && i.farmId === farm.id);
  if (idx === -1) return null;
  db.irrigationSchedules[idx] = {
    ...db.irrigationSchedules[idx],
    ...patch,
    id,
    farmId: farm.id,
  };
  writeDb(db);
  return db.irrigationSchedules[idx];
}

export function deleteIrrigation(userId: string, id: string): boolean {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return false;
  const before = db.irrigationSchedules.length;
  db.irrigationSchedules = db.irrigationSchedules.filter(
    (i) => !(i.id === id && i.farmId === farm.id)
  );
  if (db.irrigationSchedules.length === before) return false;
  writeDb(db);
  return true;
}

export function createEquipment(
  userId: string,
  input: Omit<EquipmentItem, "id" | "farmId">
): EquipmentItem | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const eq: EquipmentItem = {
    ...input,
    id: `eq_${crypto.randomUUID().slice(0, 8)}`,
    farmId: farm.id,
  };
  db.equipment.push(eq);
  writeDb(db);
  return eq;
}

export function updateEquipment(
  userId: string,
  id: string,
  patch: Partial<EquipmentItem>
): EquipmentItem | null {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return null;
  const idx = db.equipment.findIndex((e) => e.id === id && e.farmId === farm.id);
  if (idx === -1) return null;
  db.equipment[idx] = { ...db.equipment[idx], ...patch, id, farmId: farm.id };
  writeDb(db);
  return db.equipment[idx];
}

export function deleteEquipment(userId: string, id: string): boolean {
  const db = readDb();
  const farm = db.farms.find((f) => f.ownerId === userId);
  if (!farm) return false;
  const before = db.equipment.length;
  db.equipment = db.equipment.filter((e) => !(e.id === id && e.farmId === farm.id));
  if (db.equipment.length === before) return false;
  writeDb(db);
  return true;
}

export function saveCropAnalysis(analysis: CropAnalysisResult): void {
  const db = readDb();
  db.analyses.unshift(analysis);
  if (db.analyses.length > 50) {
    db.analyses = db.analyses.slice(0, 50);
  }
  writeDb(db);
}

export function markNotificationRead(
  userId: string,
  notificationId?: string
): void {
  const db = readDb();
  for (const n of db.notifications) {
    if (n.userId === userId && (!notificationId || n.id === notificationId)) {
      n.isRead = true;
    }
  }
  writeDb(db);
}

export function updateProfileAndFarm(
  userId: string,
  patch: {
    profile?: Partial<FarmerProfile>;
    farm?: Partial<Farm>;
  }
): { profile: FarmerProfile; farm: Farm } | null {
  const db = readDb();
  const pIdx = db.profiles.findIndex((p) => p.id === userId);
  const fIdx = db.farms.findIndex((f) => f.ownerId === userId);
  if (pIdx === -1 || fIdx === -1) return null;

  if (patch.profile) {
    db.profiles[pIdx] = {
      ...db.profiles[pIdx],
      ...patch.profile,
      id: userId,
    };
  }
  if (patch.farm) {
    db.farms[fIdx] = {
      ...db.farms[fIdx],
      ...patch.farm,
      id: db.farms[fIdx].id,
      ownerId: userId,
    };
  }
  writeDb(db);
  return { profile: db.profiles[pIdx], farm: db.farms[fIdx] };
}
