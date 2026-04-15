import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const TELEGRAM_BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabase = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

// Telegram API ga xabar yuborish
async function sendTelegramMessage(chatId: string, text: string) {
  if (!TELEGRAM_BOT_TOKEN || TELEGRAM_BOT_TOKEN === "your_telegram_bot_token_here") {
    console.warn("Telegram bot token not configured");
    return { ok: false, error: "Telegram bot token not configured" };
  }

  const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
  
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: text,
      parse_mode: "HTML",
    }),
  });

  const result = await response.json();
  console.log("Telegram response:", result);
  return result;
}

// Barcha obunachilarga xabar yuborish
async function broadcastMessage(text: string) {
  if (!TELEGRAM_BOT_TOKEN) {
    return { success: false, error: "Telegram bot token not configured" };
  }

  const { data: subscribers, error } = await supabase
    .from("telegram_subscribers")
    .select("chat_id")
    .eq("is_active", true);

  if (error) {
    console.error("Error fetching subscribers:", error);
    return { success: false, error };
  }

  const results = await Promise.all(
    subscribers.map((sub) => sendTelegramMessage(sub.chat_id, text))
  );

  return { success: true, sent: results.length };
}

// Telefon raqami bo'yicha xabar yuborish
async function sendToPhone(phoneNumber: string, text: string) {
  if (!TELEGRAM_BOT_TOKEN) {
    return { success: false, error: "Telegram bot token not configured" };
  }

  const { data: subscriber, error } = await supabase
    .from("telegram_subscribers")
    .select("chat_id")
    .eq("phone_number", phoneNumber)
    .eq("is_active", true)
    .single();

  if (error || !subscriber) {
    console.log("Subscriber not found for phone:", phoneNumber);
    return { success: false, error: "Subscriber not found" };
  }

  const result = await sendTelegramMessage(subscriber.chat_id, text);
  return { success: true, result };
}

serve(async (req) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    console.log("Received request:", JSON.stringify(body));

    // Telegram webhook dan kelgan xabar
    if (body.message) {
      if (!TELEGRAM_BOT_TOKEN || TELEGRAM_BOT_TOKEN === "your_telegram_bot_token_here") {
        return new Response(JSON.stringify({ error: "Bot token not configured" }), {
          status: 503,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const message = body.message;
      const chatId = message.chat.id.toString();
      const text = message.text || "";

      // /start buyrug'i
      if (text === "/start") {
        await sendTelegramMessage(
          chatId,
          "🎉 <b>Assalomu alaykum!</b>\n\n" +
          "Navbat va e'lonlar haqida bildirishnomalar olish uchun telefon raqamingizni yuboring.\n\n" +
          "📱 Masalan: +998901234567"
        );
        
        // Obunachini saqlash
        await supabase
          .from("telegram_subscribers")
          .upsert({ chat_id: chatId }, { onConflict: "chat_id" });

        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // Telefon raqami
      if (text.match(/^\+?998\d{9}$/)) {
        const phoneNumber = text.startsWith("+") ? text : `+${text}`;
        
        await supabase
          .from("telegram_subscribers")
          .update({ phone_number: phoneNumber })
          .eq("chat_id", chatId);

        await sendTelegramMessage(
          chatId,
          "✅ <b>Telefon raqamingiz saqlandi!</b>\n\n" +
          `📱 ${phoneNumber}\n\n` +
          "Endi navbatga yozilganingizda bildirishnoma olasiz."
        );

        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // /help buyrug'i
      if (text === "/help") {
        await sendTelegramMessage(
          chatId,
          "📋 <b>Yordam</b>\n\n" +
          "/start - Botni ishga tushirish\n" +
          "/status - Obuna holati\n" +
          "/help - Yordam\n\n" +
          "Telefon raqamingizni yuborib, bildirishnomalarni yoqing."
        );

        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      // /status buyrug'i
      if (text === "/status") {
        const { data: subscriber } = await supabase
          .from("telegram_subscribers")
          .select("*")
          .eq("chat_id", chatId)
          .single();

        if (subscriber?.phone_number) {
          await sendTelegramMessage(
            chatId,
            "✅ <b>Obuna faol</b>\n\n" +
            `📱 Telefon: ${subscriber.phone_number}\n` +
            "🔔 Bildirishnomalar yoqilgan"
          );
        } else {
          await sendTelegramMessage(
            chatId,
            "⚠️ <b>Telefon raqami kiritilmagan</b>\n\n" +
            "Bildirishnomalar olish uchun telefon raqamingizni yuboring."
          );
        }

        return new Response(JSON.stringify({ ok: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      return new Response(JSON.stringify({ ok: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // API orqali xabar yuborish
    if (body.action === "broadcast") {
      const result = await broadcastMessage(body.text);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (body.action === "send_to_phone") {
      const result = await sendToPhone(body.phone_number, body.text);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (body.action === "queue_notification") {
      const { phone_number, ticket_number, service_name, status, position } = body;
      
      let message = "";
      if (status === "called") {
        message = `🔔 <b>Sizning navbatingiz keldi!</b>\n\n` +
          `🎫 Chiptangiz: <b>${ticket_number}</b>\n` +
          `🏢 Xizmat: ${service_name}\n\n` +
          `Iltimos, darhol keling!`;
      } else if (status === "waiting") {
        message = `✅ <b>Navbatga yozildingiz!</b>\n\n` +
          `🎫 Chiptangiz: <b>${ticket_number}</b>\n` +
          `🏢 Xizmat: ${service_name}\n\n` +
          `Navbatingiz kelganida xabar beramiz.`;
      } else if (status === "reminder") {
        message = `⏰ <b>Navbatingiz yaqinlashdi!</b>\n\n` +
          `🎫 Chiptangiz: <b>${ticket_number}</b>\n` +
          `🏢 Xizmat: ${service_name}\n` +
          `👥 Oldingizda: ${position} kishi\n\n` +
          `Tayyor bo'ling!`;
      }

      const result = await sendToPhone(phone_number, message);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    console.error("Error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
