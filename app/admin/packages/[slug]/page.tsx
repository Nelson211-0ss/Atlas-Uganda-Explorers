import { Editor } from '@/components/admin/editor';
export default async function EditPackage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <Editor key={slug} slug={slug} />; }
