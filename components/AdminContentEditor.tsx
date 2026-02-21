'use client';

import { createClient } from '@/lib/supabase/client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Card from '@/components/ui/Card';
import { buttonClasses } from '@/components/ui/Button';
import { t } from '@/lib/i18n';
import { useClientLocale } from '@/lib/i18n-client';

export default function AdminContentEditor({ content }: { content: any[] }) {
  const locale = useClientLocale();
  const supabase = createClient();
  const router = useRouter();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [jsonValue, setJsonValue] = useState('');
  const [msg, setMsg] = useState('');

  const handleSelect = (key: string) => {
    setSelectedKey(key);
    const item = content.find(c => c.key === key);
    setJsonValue(JSON.stringify(item?.content, null, 2));
    setMsg('');
  };

  const handleSave = async () => {
    if (!selectedKey) return;
    try {
      const parsed = JSON.parse(jsonValue);
      const { error } = await supabase
        .from('site_content')
        .update({ content: parsed, updated_at: new Date().toISOString() })
        .eq('key', selectedKey);
      
      if (error) setMsg(t(locale, '저장 중 오류', 'Error saving.'));
      else setMsg(t(locale, '저장 완료', 'Saved!'));
      router.refresh();
    } catch {
      setMsg(t(locale, '잘못된 JSON 형식', 'Invalid JSON.'));
    }
  };

  return (
    <div className="grid grid-cols-3 gap-6 h-96">
      <Card className="col-span-1 overflow-y-auto">
        <h3 className="mb-4 font-display font-medium text-text">{t(locale, '콘텐츠 키', 'Content Keys')}</h3>
        <ul className="space-y-2">
          {content.map((item) => (
            <li
              key={item.key}
              onClick={() => handleSelect(item.key)}
              className={`cursor-pointer rounded p-2 text-sm ${selectedKey === item.key ? 'border border-red bg-panel2 text-text' : 'text-muted hover:bg-panel2 hover:text-text'}`}
            >
              {item.key}
            </li>
          ))}
        </ul>
      </Card>

      <Card className="col-span-2 flex flex-col">
        <div className="flex justify-between items-center mb-4">
           <h3 className="font-display font-medium text-text">{t(locale, '편집기', 'Editor')} {selectedKey && `(${selectedKey})`}</h3>
           <button
             onClick={handleSave}
             disabled={!selectedKey}
             className={buttonClasses('primary')}
           >
             {t(locale, '저장', 'Save')}
           </button>
        </div>
        {msg && <p className={`mb-2 text-sm ${msg.includes('Error') || msg.includes('Invalid') ? 'text-red' : 'text-text'}`}>{msg}</p>}
        <textarea
          className="flex-1 w-full rounded-md border border-border bg-panel2 p-2 font-mono text-sm text-text focus:border-red focus:outline-none"
          value={jsonValue}
          onChange={(e) => setJsonValue(e.target.value)}
          disabled={!selectedKey}
        />
      </Card>
    </div>
  );
}
