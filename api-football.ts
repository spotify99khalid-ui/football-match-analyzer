import axios from "axios";

/**
 * عميل API-Football (API-SPORTS v3)
 * يعمل حصريًا من جهة الخادم (Server Components / Route Handlers) — لا تستورد هذا
 * الملف داخل أي مكوّن يعمل على المتصفح (Client Component)، حتى لا يتسرب مفتاح الـ API.
 */

const BASE_URL = "https://v3.football.api-sports.io";

function getClient() {
  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey || apiKey === "YOUR_API_KEY") {
    throw new Error(
      "API_FOOTBALL_KEY غير مُعرّف. أضف مفتاح API-Football الحقيقي في ملف .env.local"
    );
  }

  return axios.create({
    baseURL: BASE_URL,
    headers: {
      "x-apisports-key": apiKey,
      "x-apisports-host": "v3.football.api-sports.io",
    },
    timeout: 15000,
  });
}

export interface ApiFootballResponse<T> {
  get: string;
  parameters: Record<string, unknown>;
  errors: unknown[] | Record<string, string>;
  results: number;
  paging: { current: number; total: number };
  response: T;
}

/**
 * دالة عامة لاستدعاء أي نقطة نهاية (endpoint) من API-Football
 * تُعيد فقط حقل response بعد التحقق من الأخطاء
 */
export async function apiFootballGet<T>(
  endpoint: string,
  params: Record<string, string | number | undefined> = {}
): Promise<T> {
  const client = getClient();

  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== "")
  );

  try {
    const { data } = await client.get<ApiFootballResponse<T>>(endpoint, {
      params: cleanParams,
    });

    if (
      data.errors &&
      ((Array.isArray(data.errors) && data.errors.length > 0) ||
        (!Array.isArray(data.errors) && Object.keys(data.errors).length > 0))
    ) {
      const errMsg = Array.isArray(data.errors)
        ? data.errors.join(", ")
        : Object.values(data.errors).join(", ");
      throw new Error(`API-Football error on ${endpoint}: ${errMsg}`);
    }

    return data.response;
  } catch (err) {
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (status === 429) {
        throw new Error("تم تجاوز الحد المسموح به من الطلبات على API-Football لهذا اليوم.");
      }
      if (status === 403 || status === 401) {
        throw new Error("مفتاح API-Football غير صالح أو منتهي الصلاحية.");
      }
      throw new Error(
        `فشل الاتصال بـ API-Football (${endpoint}): ${err.response?.status ?? err.message}`
      );
    }
    throw err;
  }
}
