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

export async function getCourseDetails({ slug } = {}) {
  try {
    const supabase = await createClient();
    const { data: row, error } = await supabase.from("courses").select("id, department_id, instructor_id, title, slug, description, thumbnail_url, level, price, currency, status, learning_objectives, requirements, intended_audience, departments(name, slug), instructor:profiles(id, full_name, email)").eq("slug", slug || "").in("status", ["coming-soon", "available"]).maybeSingle();
    if (error || !row) return { course: null, modules: [], lessons: [], related: [], error: error ? "The course could not be loaded." : null };
    const [{ data: modules }, { data: lessons }, { data: related }] = await Promise.all([
      supabase.from("course_modules").select("id, title, description, module_order").eq("course_id", row.id).order("module_order"),
      supabase.from("lessons").select("id, module_id, title, description, lesson_order, estimated_duration, is_published, is_free_preview").eq("course_id", row.id).eq("is_published", true).order("lesson_order"),
      supabase.from("courses").select("id, slug, title, thumbnail_url, level, price, currency, status, departments(name, slug)").eq("department_id", row.department_id).eq("status", "available").neq("id", row.id).order("created_at", { ascending: true }).limit(3),
    ]);
    const department = Array.isArray(row.departments) ? row.departments[0] : row.departments;
    return { course: { ...mapCourse(row), instructor: row.instructor || null, departmentId: row.department_id, departmentName: department?.name || null }, modules: modules ?? [], lessons: lessons ?? [], related: (related ?? []).map(mapCourse), error: null };
  } catch {
    return { course: null, modules: [], lessons: [], related: [], error: "Connect Supabase and apply the database migrations to load this course." };
  }
}
