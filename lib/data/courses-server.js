import { createClient } from "@/lib/supabase/server";

function mapCourse(row) {
  const department = Array.isArray(row.departments) ? row.departments[0] : row.departments;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    summary: row.description,
    description: row.description,
    category: department?.slug,
    department: department?.name,
    level: row.level,
    status: row.status,
    thumbnail: row.thumbnail_url,
    price: row.price == null ? null : { [row.currency || "NGN"]: row.price },
    currency: row.currency || "NGN",
    objectives: Array.isArray(row.learning_objectives) ? row.learning_objectives : [],
    skills: [],
    audience: row.intended_audience,
    prerequisites: Array.isArray(row.requirements) ? row.requirements : [],
    curriculum: [],
  };
}

export async function getDatabaseCourses({ category, slug, limit, featured = false } = {}) {
  try {
    const supabase = await createClient();
    let query = supabase.from("courses").select("*, departments(name, slug)").in("status", ["coming-soon", "available"]).order("created_at", { ascending: true });
    if (category) query = query.eq("departments.slug", category);
    if (featured) query = query.eq("is_featured", true);
    if (slug) query = query.eq("slug", slug).maybeSingle();
    else if (limit) query = query.limit(limit);
    const { data, error } = await query;
    if (error) return { courses: [], error: "The course catalogue is temporarily unavailable." };
    return { courses: (slug ? (data ? [data] : []) : data ?? []).map(mapCourse), error: null };
  } catch {
    return { courses: [], error: "Connect Supabase and apply the database migrations to load courses." };
  }
}

export async function getDatabaseDepartments() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("departments").select("id, name, slug, description, image_url").eq("is_active", true).order("created_at");
    return { departments: data ?? [], error: error ? "Departments are temporarily unavailable." : null };
  } catch {
    return { departments: [], error: "Connect Supabase and apply the database migrations to load departments." };
  }
}
