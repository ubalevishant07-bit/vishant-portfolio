export type FieldType = 'text' | 'textarea' | 'checkbox' | 'number' | 'date' | 'year' | 'tags' | 'url' | 'file'
export interface Field { key: string; label: string; type: FieldType; required?: boolean; pattern?: string }
export interface Resource {
  table: string; title: string; label: (r: Record<string, any>) => string
  fields: Field[]; order: string; transform?: (v: Record<string, any>) => Record<string, any>
}
const t = (key: string, label: string, required = false): Field => ({ key, label, type: 'text', required })
const area = (key: string, label: string): Field => ({ key, label, type: 'textarea' })
const check = (key: string, label: string): Field => ({ key, label, type: 'checkbox' })
const slug: Field = { key: 'slug', label: 'Slug (lowercase letters, numbers, hyphens)', type: 'text', required: true, pattern: '[a-z0-9\\-]+' }

export const RESOURCES: Record<string, Resource> = {
  profile: { table: 'profile', title: 'Profile', order: 'id', label: r => r.full_name, fields: [
    t('full_name', 'Full name', true), t('headline', 'Headline'), area('intro', 'Intro'), area('about', 'About'),
    { key: 'avatar_url', label: 'Profile image', type: 'file' }, t('contact_email', 'Contact email'),
    { key: 'currently_learning', label: 'Currently learning (comma separated)', type: 'tags' } ] },
  projects: { table: 'projects', title: 'Projects', order: 'sort_order', label: r => r.title, fields: [
    t('title', 'Title', true), slug, t('summary', 'Short description'), t('category', 'Category'), t('status', 'Status (e.g. in-progress, completed)'),
    { key: 'cover_url', label: 'Cover image', type: 'file' },
    area('overview', 'Overview'), area('problem', 'Problem'), area('solution', 'Solution'),
    { key: 'features', label: 'Features (comma separated)', type: 'tags' }, { key: 'technologies', label: 'Technologies (comma separated)', type: 'tags' },
    { key: 'github_url', label: 'GitHub URL', type: 'url' }, { key: 'demo_url', label: 'Live demo URL', type: 'url' }, { key: 'docs_url', label: 'Documentation URL', type: 'url' },
    { key: 'sort_order', label: 'Order', type: 'number' }, check('featured', 'Featured on home page'), check('published', 'Published') ] },
  project_images: { table: 'project_images', title: 'Project gallery', order: 'sort_order', label: r => r.alt || r.url, fields: [
    t('project_id', 'Project ID (copy from projects table in Supabase)', true), { key: 'url', label: 'Image', type: 'file', required: true }, t('alt', 'Alt text'), { key: 'sort_order', label: 'Order', type: 'number' } ] },
  skills: { table: 'skills', title: 'Skills', order: 'sort_order', label: r => `${r.name} (${r.category})`, fields: [
    t('name', 'Skill', true), t('category', 'Category', true), t('icon', 'Icon name'), { key: 'sort_order', label: 'Order', type: 'number' }, check('visible', 'Visible') ] },
  education: { table: 'education', title: 'Education', order: 'sort_order', label: r => `${r.course}, ${r.institution}`, fields: [
    t('institution', 'Institution', true), t('course', 'Course', true), t('department', 'Department'), area('description', 'Description'),
    { key: 'start_date', label: 'Start (YYYY)', type: 'year' }, { key: 'end_date', label: 'End (YYYY)', type: 'year' }, { key: 'sort_order', label: 'Order', type: 'number' }, check('visible', 'Visible') ] },
  achievements: { table: 'achievements', title: 'Achievements', order: 'achieved_on', label: r => r.title, fields: [
    t('title', 'Title', true), area('description', 'Description'), { key: 'achieved_on', label: 'Date', type: 'date' },
    { key: 'image_url', label: 'Supporting image', type: 'file' }, check('featured', 'Highlight on home page'), check('visible', 'Visible') ] },
  certificates: { table: 'certificates', title: 'Certificates', order: 'sort_order', label: r => `${r.name} (${r.issuer})`,
    transform: v => ({ ...v, file_type: v.file_url ? (/\.pdf($|\?)/i.test(v.file_url) ? 'pdf' : 'image') : null }), fields: [
    t('name', 'Name', true), t('issuer', 'Issuer', true), { key: 'issued_on', label: 'Issue date', type: 'date' }, t('credential_id', 'Credential ID'),
    { key: 'credential_url', label: 'Credential URL', type: 'url' }, t('category', 'Category'), { key: 'file_url', label: 'Certificate (image or PDF)', type: 'file' },
    { key: 'sort_order', label: 'Order', type: 'number' }, check('visible', 'Visible') ] },
  blog: { table: 'blog_posts', title: 'Blog', order: 'created_at', label: r => `${r.title}${r.published ? '' : ' (draft)'}`,
    transform: v => ({ ...v, published_at: v.published ? v.published_at ?? new Date().toISOString() : null }), fields: [
    t('title', 'Title', true), slug, t('category', 'Category'), t('excerpt', 'Excerpt'), { key: 'cover_url', label: 'Cover image', type: 'file' },
    area('content', 'Content (Markdown-style paragraphs)'), check('featured', 'Featured'), check('published', 'Published') ] },
  gallery: { table: 'gallery', title: 'Gallery', order: 'sort_order', label: r => r.caption || r.url, fields: [
    { key: 'url', label: 'Image', type: 'file', required: true }, t('caption', 'Caption'), { key: 'sort_order', label: 'Order', type: 'number' } ] },
}

