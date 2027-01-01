import { contextBridge, type IpcRendererEvent, ipcRenderer } from "electron";
import {
  type EventChannel,
  type IpcChannel,
  type PrepairApi,
  type PrepairEvents,
  type PrepairInvoke,
  SAVE_NOTE_NOW,
} from "../shared/ipc";

function invoke<C extends IpcChannel>(
  channel: C,
  ...args: Parameters<PrepairInvoke[C]>
): ReturnType<PrepairInvoke[C]> {
  return ipcRenderer.invoke(channel, ...args) as ReturnType<PrepairInvoke[C]>;
}

const api = {
  getAppInfo: () => invoke("getAppInfo"),
  detectClaude: () => invoke("detectClaude"),
  startMatch: (subconceptId) => invoke("startMatch", subconceptId),
  submitAnswer: (matchId, text) => invoke("submitAnswer", matchId, text),
  abortMatch: (matchId) => invoke("abortMatch", matchId),
  startAssistant: (context, earlier) => invoke("startAssistant", context, earlier),
  askAssistant: (sessionId, question, context) =>
    invoke("askAssistant", sessionId, question, context),
  closeAssistant: (sessionId) => invoke("closeAssistant", sessionId),
  getAssistantModels: () => invoke("getAssistantModels"),
  setAssistantChoice: (choice) => invoke("setAssistantChoice", choice),
  listNotes: () => invoke("listNotes"),
  readNote: (path) => invoke("readNote", path),
  writeNote: (path, content, expectedBase) => invoke("writeNote", path, content, expectedBase),
  createNote: (folder, name) => invoke("createNote", folder, name),
  getNotesSyncStatus: () => invoke("getNotesSyncStatus"),
  listPartnerNotes: () => invoke("listPartnerNotes"),
  readPartnerNote: (path) => invoke("readPartnerNote", path),
  watchPartnerLatest: (active) => invoke("watchPartnerLatest", active),
  getSubconceptPage: (subconceptId) => invoke("getSubconceptPage", subconceptId),
  // Drills (src/main/drills.ts).
  getDrills: (subconceptId) => invoke("getDrills", subconceptId),
  submitDrillAttempt: (request) => invoke("submitDrillAttempt", request),
  runDrillCode: (request) => invoke("runDrillCode", request),
  cancelDrillRun: () => invoke("cancelDrillRun"),
  getDrillCompletion: (subconceptId) => invoke("getDrillCompletion", subconceptId),
  getDrillCompletions: (subconceptIds) => invoke("getDrillCompletions", subconceptIds),
  // Ladder, account and pair (src/main/sync.ts).
  getLadder: () => invoke("getLadder"),
  getRecallResult: (subconceptId) => invoke("getRecallResult", subconceptId),
  signIn: () => invoke("signIn"),
  cancelSignIn: () => invoke("cancelSignIn"),
  signOut: () => invoke("signOut"),
  updateAccount: (identity) => invoke("updateAccount", identity),
  createInvite: () => invoke("createInvite"),
  joinPair: (code) => invoke("joinPair", code),
  getSessionStatus: () => invoke("getSessionStatus"),
  takeOverSession: () => invoke("takeOverSession"),
  // Ranked play (src/main/games.ts).
  getRanked: () => invoke("getRanked"),
  startGame: (track, kind) => invoke("startGame", track, kind),
  getGame: () => invoke("getGame"),
  answerGamePart: (gameId, part, answer) => invoke("answerGamePart", gameId, part, answer),
  runGameCode: (gameId, part, program, entry) =>
    invoke("runGameCode", gameId, part, program, entry),
  finishGame: (gameId) => invoke("finishGame", gameId),
  getGameResult: (gameId) => invoke("getGameResult", gameId),
  getGameReview: (gameId) => invoke("getGameReview", gameId),
  markResultSeen: (gameId) => invoke("markResultSeen", gameId),
  startDue: (dueId) => invoke("startDue", dueId),
  runDueCode: (dueId, program, entry) => invoke("runDueCode", dueId, program, entry),
  submitDue: (dueId, answer) => invoke("submitDue", dueId, answer),
  markDropsSeen: () => invoke("markDropsSeen"),
  declinePlacement: (track) => invoke("declinePlacement", track),
  retakePlacement: (track) => invoke("retakePlacement", track),
  // Settings (src/main/sync.ts and src/main/ai.ts).
  setLeetcode: (username) => invoke("setLeetcode", username),
  getClaudeFolder: () => invoke("getClaudeFolder"),
  chooseClaudeFolder: () => invoke("chooseClaudeFolder"),
  resetClaudeFolder: () => invoke("resetClaudeFolder"),
  // Updates (src/main/updates.ts).
  getUpdateStatus: () => invoke("getUpdateStatus"),
  installUpdate: () => invoke("installUpdate"),
  saveNoteNow(path, content, expectedBase) {
    ipcRenderer.sendSync(SAVE_NOTE_NOW, path, content, expectedBase);
  },
  on<E extends EventChannel>(channel: E, listener: (payload: PrepairEvents[E]) => void) {
    // Payloads come from main and are trusted to match the contract.
    const handler = (_event: IpcRendererEvent, payload: PrepairEvents[E]) => listener(payload);
    ipcRenderer.on(channel, handler);
    return () => {
      ipcRenderer.off(channel, handler);
    };
  },
} satisfies PrepairApi;

contextBridge.exposeInMainWorld("prepair", api);
