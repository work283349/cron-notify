// 引入 connection：告訴 Next.js 這支 API 必須在每次請求時執行，不能在建置時預先產生
import { connection } from "next/server";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入時間紀錄的 Model
import TimeRecord from "@/models/TimeRecord";

// 共用的處理函式：每被呼叫一次，就新增一筆時間紀錄
async function recordTime(request: Request) {
  // 等待請求進來，確保這支 API 不會被預先渲染成靜態結果
  await connection();

  // 從環境變數讀取 cron 密鑰
  const cronSecret = process.env.CRON_SECRET;

  // 如果伺服器沒有設定 CRON_SECRET，就拒絕執行，避免 API 在沒保護的情況下被打
  if (!cronSecret) {
    // 在伺服器終端機印出提醒
    console.error("尚未設定 CRON_SECRET 環境變數");
    // 回傳 500，代表伺服器設定有問題
    return Response.json({ success: false, message: "伺服器尚未設定 CRON_SECRET" }, { status: 500 });
  } // 檢查 CRON_SECRET 結束

  // 從請求標頭讀取 Authorization 的值（格式應為「Bearer 密鑰」）
  const authHeader = request.headers.get("authorization");

  // 比對標頭是否等於「Bearer + 空格 + 密鑰」
  if (authHeader !== `Bearer ${cronSecret}`) {
    // 不符合就回傳 401，代表未授權
    return Response.json({ success: false, message: "未授權" }, { status: 401 });
  } // 驗證密鑰結束

  // 嘗試執行資料庫操作
  try {
    // 先連線到 MongoDB
    await connectDB();

    // 建立一筆新的時間紀錄，時間為現在
    const record = await TimeRecord.create({ recordedAt: new Date() });

    // 回傳成功訊息與剛建立的資料，狀態碼 201 代表「已建立」
    return Response.json({ success: true, data: record }, { status: 201 });
  } catch (error) {
    // 在伺服器終端機印出錯誤，方便除錯
    console.error("新增時間紀錄失敗：", error);

    // 回傳失敗訊息，狀態碼 500 代表伺服器錯誤
    return Response.json({ success: false, message: "新增時間紀錄失敗" }, { status: 500 });
  } // try/catch 結束
} // recordTime 函式結束

// GET 請求：cron-job.org 排程定時呼叫時使用（也可以直接用瀏覽器打開網址測試）
export async function GET(request: Request) {
  // 把請求傳進去驗證密鑰，通過後新增時間紀錄並回傳結果
  return recordTime(request);
} // GET 結束

