import { useRef, useState } from 'react';
import { Download, Trash2, Upload } from 'lucide-react';
import { useStore } from '../lib/store';
import { dayKey, parseProgress, type Progress } from '../lib/progress';
import { Dialog } from './ui';

export function Settings({ onClose }: { onClose: () => void }) {
  const { progress, setGoal, replace, reset } = useStore();
  const file = useRef<HTMLInputElement>(null);
  const [incoming, setIncoming] = useState<Progress | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [note, setNote] = useState('');

  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `firstpass-${dayKey()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNote('Файл с прогрессом сохранён.');
  };
  const load = async (f?: File) => {
    if (!f) return;
    try {
      const p = parseProgress(JSON.parse(await f.text()));
      setIncoming(p);
      setNote(p ? '' : 'Это не файл прогресса FirstPass. Текущий прогресс не изменился.');
    } catch {
      setNote('Файл не читается. Текущий прогресс не изменился.');
    }
    if (file.current) file.current.value = '';
  };
  const summary = (p: Progress) => `вопросов начато: ${Object.keys(p.cards).length}, опыт: ${p.xp}`;

  return (
    <Dialog title="Настройки" onClose={onClose}>
      <div className="space-y-6">
        <label className="flex items-center justify-between gap-3"><span className="font-semibold">Цель на день</span>
          <select className="field" value={progress.dailyGoal} onChange={(e) => setGoal(Number(e.target.value))}>
            {[...new Set([5, 10, 15, 25, 40, progress.dailyGoal])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{n} ответов</option>)}
          </select>
        </label>
        <section>
          <h3 className="font-semibold">Перенос прогресса</h3>
          <p className="mb-3 mt-1 text-sm text-muted">Прогресс хранится только в этом браузере. Сохраните файл, чтобы открыть его на другом устройстве.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={save}><Download aria-hidden className="h-4 w-4" />Сохранить в файл</button>
            <button type="button" className="btn" onClick={() => file.current?.click()}><Upload aria-hidden className="h-4 w-4" />Загрузить из файла</button>
            <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Файл прогресса" onChange={(e) => void load(e.target.files?.[0])} />
          </div>
          {incoming && (
            <div className="mt-3 rounded-xl border border-warn/50 p-3 text-sm">
              <p>В файле — {summary(incoming)}. Сейчас — {summary(progress)}. Файл полностью заменит текущий прогресс.</p>
              <div className="mt-3 flex gap-2"><button type="button" className="btn btn-primary" onClick={() => { replace(incoming); setIncoming(null); setNote('Прогресс загружен.'); }}>Заменить</button><button type="button" className="btn" onClick={() => setIncoming(null)}>Отмена</button></div>
            </div>
          )}
        </section>
        <section>
          <h3 className="font-semibold">Сброс</h3>
          {!confirmReset
            ? <button type="button" className="btn mt-2 text-bad" onClick={() => setConfirmReset(true)}><Trash2 aria-hidden className="h-4 w-4" />Сбросить прогресс</button>
            : <div className="mt-2 rounded-xl border border-bad/50 p-3 text-sm">
                <p>Удалятся ответы, опыт, черновики задач и история собеседований. Вернуть их можно будет только из сохранённого файла.</p>
                <div className="mt-3 flex gap-2"><button type="button" className="btn text-bad" onClick={() => { reset(); setConfirmReset(false); setNote('Прогресс сброшен.'); }}>Удалить всё</button><button type="button" className="btn" onClick={() => setConfirmReset(false)}>Отмена</button></div>
              </div>}
        </section>
        <p role="status" className="text-sm text-good">{note}</p>
      </div>
    </Dialog>
  );
}
