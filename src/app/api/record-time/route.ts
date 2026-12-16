// 引入 connection：告訴 Next.js 這支 API 必須在每次請求時執行，不能在建置時預先產生
import { connection } from "next/server";
// 引入資料庫連線函式
import { connectDB } from "@/lib/mongodb";
// 引入時間紀錄的 Model
import TimeRecord from "@/models/TimeRecord";

// 共用的處理函式：每被呼叫一次，就新增一筆時間紀錄
async function recordTime() {
  // 等待請求進來，確保這支 API 不會被預先渲染成靜態結果
  await connection();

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
export async function GET() {
  // 執行新增時間紀錄並回傳結果
  return recordTime();
} // GET 結束

