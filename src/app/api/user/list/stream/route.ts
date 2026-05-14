import { NextRequest } from "next/server";
import { on } from "@/lib/events";

export async function GET(request: NextRequest) {
  const stream = new ReadableStream({
    start(controller) {
      const send = (data: Record<string, unknown>) => {
        const msg = `data: ${JSON.stringify(data)}\n\n`;
        controller.enqueue(new TextEncoder().encode(msg));
      };

      const unsubListUpdate = on("list:update", (payload) => {
        send({ type: "update", payload });
      });

      const unsubFavorite = on("list:favorite", (payload) => {
        send({ type: "favorite", payload });
      });

      request.signal.addEventListener("abort", () => {
        unsubListUpdate();
        unsubFavorite();
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
