import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

import * as research from "./research.server";

const idInput = (data: unknown) => z.object({ id: z.string().uuid() }).parse(data);
const topicInput = (data: unknown) =>
  z.object({ topic: z.string().trim().min(3).max(300) }).parse(data);

export const listReports = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(({ context }) => research.listReports(context.supabase));

export const getReport = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.getReport(context.supabase, data.id));

export const createReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(topicInput)
  .handler(({ context, data }) =>
    research.createReport(context.supabase, context.userId, data.topic),
  );

export const deleteReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.deleteReport(context.supabase, data.id));

export const retryReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.retryReport(context.supabase, data.id));

export const runSearch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.runSearchStage(context.supabase, data.id));

export const runRead = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.runReadStage(context.supabase, data.id));

export const runWrite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.runWriteStage(context.supabase, data.id));

export const runCritic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(idInput)
  .handler(({ context, data }) => research.runCriticStage(context.supabase, data.id));
