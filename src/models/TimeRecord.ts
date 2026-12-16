// 從 mongoose 引入建立 Schema / Model 需要的工具與型別
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

// 定義「時間紀錄」的資料結構
const timeRecordSchema = new Schema(
  {
    // recordedAt：API 被呼叫的時間點
    recordedAt: {
      // 型別為日期
      type: Date,
      // 必填欄位
      required: true,
      // 預設值為建立當下的時間
      default: Date.now,
    }, // recordedAt 欄位結束
  },
  {
    // 自動加上 createdAt、updatedAt 兩個時間欄位
    timestamps: true,
  } // Schema 選項結束
); // timeRecordSchema 定義結束

// 從 Schema 自動推導出 TypeScript 型別
export type TimeRecordType = InferSchemaType<typeof timeRecordSchema>;

// 如果 Model 已經存在（熱重載時）就沿用，否則建立新的 Model（集合名稱為 timerecords）
const TimeRecord: Model<TimeRecordType> =
  // 先嘗試拿已註冊的 Model，拿不到再用 Schema 建立
  (mongoose.models.TimeRecord as Model<TimeRecordType>) ?? mongoose.model<TimeRecordType>("TimeRecord", timeRecordSchema);

// 預設匯出 TimeRecord Model 供 API 使用
export default TimeRecord;
