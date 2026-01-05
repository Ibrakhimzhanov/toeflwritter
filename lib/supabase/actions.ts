"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "./server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/en");
}

export async function getUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return profile;
}

export async function updateProfile(data: {
  full_name?: string;
  preferred_language?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) throw new Error("Not authenticated");

  const { error } = await supabase
    .from("profiles")
    .update(data)
    .eq("id", user.id);

  if (error) throw error;

  revalidatePath("/", "layout");
}

export async function decrementChecks() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return;

  const { data: profile } = await supabase
    .from("profiles")
    .select("subscription_tier, checks_remaining")
    .eq("id", user.id)
    .single();

  if (!profile) return;

  // Don't decrement for paid users
  if (profile.subscription_tier !== "free") return;

  // Decrement checks
  if (profile.checks_remaining > 0) {
    await supabase
      .from("profiles")
      .update({ checks_remaining: profile.checks_remaining - 1 })
      .eq("id", user.id);
  }
}

export async function saveEssay(essayData: {
  essay_type: string;
  essay_text: string;
  word_count: number;
  overall_score: number;
  development_score: number;
  organization_score: number;
  language_score: number;
  mechanics_score: number;
  feedback: object;
  topic_id?: string;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("essays")
    .insert({
      ...essayData,
      user_id: user?.id || null,
      is_detailed_unlocked: !!user,
    })
    .select()
    .single();

  if (error) throw error;

  // Decrement checks for free users
  if (user) {
    await decrementChecks();
  }

  return data;
}

export async function getUserEssays() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return [];

  const { data: essays } = await supabase
    .from("essays")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return essays || [];
}
