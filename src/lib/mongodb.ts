// 引入 mongoose 套件，用來連線與操作 MongoDB
import mongoose from "mongoose";

// 從環境變數讀取 MongoDB 連線字串
const MONGODB_URI = process.env.MONGODB_URI;

// 定義快取物件的型別：conn 存已建立的連線，promise 存連線中的 Promise
type MongooseCache = {
  // 已建立好的 mongoose 連線（尚未連線時為 null）
  conn: typeof mongoose | null;
  // 正在連線中的 Promise（尚未開始連線時為 null）
  promise: Promise<typeof mongoose> | null;
}; // MongooseCache 型別定義結束

// 擴充全域物件的型別，讓 global 上可以掛一個 mongooseCache
declare global {
  // 使用 var 宣告，才能掛在 globalThis 上
  var mongooseCache: MongooseCache | undefined;
} // declare global 結束

// 取得全域快取；若不存在就建立一個新的空快取（避免開發模式熱重載時重複連線）
const cached: MongooseCache = global.mongooseCache ?? { conn: null, promise: null };

// 把快取存回全域物件，讓下次熱重載時還能拿到同一份
global.mongooseCache = cached;

// 匯出連線函式，每個 API 在操作資料庫前都先呼叫它
export async function connectDB() {
  // 如果沒有設定 MONGODB_URI，直接丟出錯誤提醒
  if (!MONGODB_URI) {
    // 丟出錯誤，說明缺少環境變數
    throw new Error("請在 .env.local 設定 MONGODB_URI");
  } // 檢查 MONGODB_URI 結束

  // 如果已經有連線，直接回傳，不用重新連
  if (cached.conn) {
    // 回傳既有連線
    return cached.conn;
  } // 檢查既有連線結束

  // 如果還沒有正在進行的連線，就開始建立連線
  if (!cached.promise) {
    // 呼叫 mongoose.connect 建立連線，並把 Promise 存進快取
    cached.promise = mongoose.connect(MONGODB_URI);
  } // 建立連線 Promise 結束

  // 嘗試等待連線完成
  try {
    // 等待連線完成，並把結果存進快取
    cached.conn = await cached.promise;
  } catch (error) {
    // 連線失敗時清掉 Promise，讓下次可以重新嘗試
    cached.promise = null;
    // 把錯誤往外丟，讓呼叫端處理
    throw error;
  } // try/catch 結束

  // 回傳建立好的連線
  return cached.conn;
} // connectDB 函式結束
