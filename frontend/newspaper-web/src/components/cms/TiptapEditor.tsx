'use client';

import { useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Undo2,
  Redo2,
  Link2,
  ImagePlus,
  Loader2,
} from 'lucide-react';
import { uploadEditorialImage } from '@/lib/cms-api';

interface TiptapEditorProps {
  value: string;
  onChange: (html: string) => void;
}

export function TiptapEditor({ value, onChange }: TiptapEditorProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { class: 'text-emerald-700 underline' },
      }),
      Image.configure({
        HTMLAttributes: {
          class: 'my-4 rounded border border-stone-300 max-h-[480px] w-auto mx-auto',
        },
      }),
      Placeholder.configure({
        placeholder: 'متن اصلی مقاله را اینجا بنویسید...',
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        dir: 'rtl',
        class:
          'prose prose-stone max-w-none min-h-[320px] p-4 focus:outline-none font-serif text-base leading-8 text-stone-900',
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  if (!editor) return null;

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('آدرس پیوند (URL):', previousUrl ?? 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const url = await uploadEditorialImage(file);
      editor.chain().focus().setImage({ src: url, alt: file.name }).run();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'خطا در بارگذاری تصویر');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const btnClass = (active: boolean) =>
    `p-1.5 rounded border text-xs transition-colors ${
      active
        ? 'bg-stone-900 text-white border-stone-900'
        : 'bg-white text-stone-700 border-stone-300 hover:bg-stone-100'
    }`;

  return (
    <div dir="rtl" className="border border-stone-300 rounded-lg bg-white overflow-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1.5 p-2 bg-stone-100 border-b border-stone-300">
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={btnClass(editor.isActive('bold'))}
          title="ضخیم (Bold)"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={btnClass(editor.isActive('italic'))}
          title="مورب (Italic)"
        >
          <Italic className="w-4 h-4" />
        </button>

        <span className="h-5 w-px bg-stone-300 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          className={btnClass(editor.isActive('heading', { level: 2 }))}
          title="تیتر میانی ۲"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          className={btnClass(editor.isActive('heading', { level: 3 }))}
          title="تیتر میانی ۳"
        >
          <Heading3 className="w-4 h-4" />
        </button>

        <span className="h-5 w-px bg-stone-300 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={btnClass(editor.isActive('bulletList'))}
          title="فهرست نقطه‌ای"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={btnClass(editor.isActive('orderedList'))}
          title="فهرست شماره‌دار"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={btnClass(editor.isActive('blockquote'))}
          title="نقل‌قول"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={setLink}
          className={btnClass(editor.isActive('link'))}
          title="افزودن پیوند"
        >
          <Link2 className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1 px-2 py-1.5 rounded border border-stone-300 bg-white text-stone-700 text-xs hover:bg-stone-100 disabled:opacity-50"
          title="بارگذاری تصویر داخل متن"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <ImagePlus className="w-4 h-4" />
          )}
          <span>{uploading ? 'در حال آپلود...' : 'تصویر'}</span>
        </button>

        <span className="h-5 w-px bg-stone-300 mx-1" />

        <button
          type="button"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
          className="p-1.5 rounded border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-30"
          title="بازگشت (Undo)"
        >
          <Undo2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
          className="p-1.5 rounded border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 disabled:opacity-30"
          title="انجام دوباره (Redo)"
        >
          <Redo2 className="w-4 h-4" />
        </button>
      </div>

      {/* Editor Surface */}
      <EditorContent editor={editor} />
    </div>
  );
}
