import { useRef, useEffect } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Heading3,
  Link as LinkIcon,
  RemoveFormatting,
} from 'lucide-react';

/**
 * Lightweight zero-dependency Rich Text Editor (works like TinyMCE without API keys).
 * Outputs clean HTML via onChange(html).
 */
export default function RichTextEditor({ value = '', onChange, placeholder = 'Write blog / travel guide...' }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== (value || '')) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command, arg = null) => {
    editorRef.current?.focus();
    document.execCommand(command, false, arg);
    onChange?.(editorRef.current?.innerHTML || '');
  };

  const handleLink = () => {
    const url = window.prompt('Enter URL (https://...)');
    if (url) exec('createLink', url);
  };

  const btnCls =
    'inline-flex h-7 w-7 items-center justify-center rounded border border-transparent text-slate-600 transition hover:border-slate-300 hover:bg-white hover:text-[#0F2744]';

  return (
    <div className="overflow-hidden rounded-[10px] border border-slate-200 bg-white focus-within:border-[#1B4978] focus-within:ring-2 focus-within:ring-[#1B4978]/15">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 px-2.5 py-1.5">
        <button type="button" title="Heading 2" onClick={() => exec('formatBlock', 'h2')} className={btnCls}>
          <Heading2 className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Heading 3" onClick={() => exec('formatBlock', 'h3')} className={btnCls}>
          <Heading3 className="h-3.5 w-3.5" />
        </button>
        <span className="mx-1 h-4 w-px bg-slate-300" />
        <button type="button" title="Bold" onClick={() => exec('bold')} className={btnCls}>
          <Bold className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Italic" onClick={() => exec('italic')} className={btnCls}>
          <Italic className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Underline" onClick={() => exec('underline')} className={btnCls}>
          <Underline className="h-3.5 w-3.5" />
        </button>
        <span className="mx-1 h-4 w-px bg-slate-300" />
        <button type="button" title="Bullet List" onClick={() => exec('insertUnorderedList')} className={btnCls}>
          <List className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Numbered List" onClick={() => exec('insertOrderedList')} className={btnCls}>
          <ListOrdered className="h-3.5 w-3.5" />
        </button>
        <span className="mx-1 h-4 w-px bg-slate-300" />
        <button type="button" title="Insert Link" onClick={handleLink} className={btnCls}>
          <LinkIcon className="h-3.5 w-3.5" />
        </button>
        <button type="button" title="Clear Formatting" onClick={() => exec('removeFormat')} className={btnCls}>
          <RemoveFormatting className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onChange?.(e.currentTarget.innerHTML)}
        className="min-h-[160px] max-h-[280px] overflow-y-auto px-4 py-3 text-xs leading-relaxed text-slate-800 outline-none [&_h2]:my-2 [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-[#0F2744] [&_h3]:my-1.5 [&_h3]:text-sm [&_h3]:font-bold [&_h3]:text-[#1B4978] [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5 empty:before:pointer-events-none empty:before:text-slate-400 empty:before:content-[attr(data-placeholder)]"
      />
    </div>
  );
}
