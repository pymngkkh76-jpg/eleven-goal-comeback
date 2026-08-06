import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

export const recordComebackServer = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        deviceId: z.string().uuid(),
        legendName: z.string().max(16),
        motmName: z.string().trim().min(1).max(80),
        motmNation: z.string().trim().min(1).max(60),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: result, error } = await supabaseAdmin.rpc("record_comeback", {
      _device_id: data.deviceId,
      _legend_name: data.legendName.trim(),
      _motm_name: data.motmName,
      _motm_nation: data.motmNation,
    });
    if (error) throw new Error("The record books could not be updated.");
    return result;
  });