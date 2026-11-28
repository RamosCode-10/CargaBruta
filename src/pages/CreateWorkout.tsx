import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Trash2, CheckCircle2, Dumbbell, ChevronRight, Info, ClipboardList, Pencil, ChevronUp, ChevronDown, Check } from 'lucide-react';
import { useRoutineStore, type Exercise } from '../store/useRoutineStore';
import { TEMPLATE_PLANS, type TemplatePlan } from '../lib/templates';

export default function CreateWorkout() {
  const navigate = useNavigate();
  const { routines, addRoutine, addExercise, removeExercise, updateExercise, moveExercise, renameRoutine, setActiveRoutine, deleteRoutine, activeRoutineId } = useRoutineStore();

  const [routineName, setRoutineName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [currentRoutineId, setCurrentRoutineId] = useState<string | null>(null);
  const [showTemplates, setShowTemplates] = useState(false);
  const [noteEditId, setNoteEditId] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [editName, setEditName] = useState('');
  const [editSets, setEditSets] = useState('');
  const [editReps, setEditReps] = useState('');
  const [editRest, setEditRest] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [renameText, setRenameText] = useState('');

  const [exName, setExName] = useState('');
  const [exSets, setExSets] = useState('3');
  const [exReps, setExReps] = useState('12');
  const [exRest, setExRest] = useState('60');

  const handleCreateRoutine = () => {
    if (routineName.trim()) {
      const newId = addRoutine(routineName.trim());
      setCurrentRoutineId(newId);
      setIsCreating(false);
      setRoutineName('');
    }
  };

  const handleAddExercise = () => {
    if (exName.trim() && currentRoutineId) {
      addExercise(currentRoutineId, {
        name: exName.trim(),
        sets: parseInt(exSets),
        reps: parseInt(exReps),
        restTime: parseInt(exRest)
      });
      setExName('');
    }
  };

  // Adiciona todas as fichas de um modelo pronto; se não há ficha ativa, ativa a primeira
  const handleAddPlan = (plan: TemplatePlan) => {
    let firstId: string | null = null;
    plan.routines.forEach((r) => {
      const id = addRoutine(r.name);
      if (!firstId) firstId = id;
      r.exercises.forEach((e) => addExercise(id, e));
    });
    if (!activeRoutineId && firstId) setActiveRoutine(firstId);
    setShowTemplates(false);
  };

  const selectedRoutine = routines.find(r => r.id === currentRoutineId);

  const clamp = (value: string, min: number, max: number, fallback: number): number => {
    const n = parseInt(value, 10);
    return Number.isFinite(n) ? Math.min(Math.max(n, min), max) : fallback;
  };

  const openNote = (ex: Exercise) => {
    setNoteEditId(ex.id);
    setEditName(ex.name);
    setEditSets(String(ex.sets));
    setEditReps(String(ex.reps));
    setEditRest(String(ex.restTime));
    setNoteText(ex.note ?? '');
  };

  const saveNote = () => {
    const original = selectedRoutine?.exercises.find((e) => e.id === noteEditId);
    if (selectedRoutine && noteEditId && original) {
      updateExercise(selectedRoutine.id, noteEditId, {
        name: editName.trim() || original.name,
        sets: clamp(editSets, 1, 20, original.sets),
        reps: clamp(editReps, 1, 100, original.reps),
        restTime: clamp(editRest, 0, 600, original.restTime),
        note: noteText.trim() || undefined,
      });
    }
    setNoteEditId(null);
  };

  const exerciseCount = selectedRoutine?.exercises.length ?? 0;

  const startRename = () => {
    setRenameText(selectedRoutine?.name ?? '');
    setRenaming(true);
  };

  const saveRename = () => {
    const name = renameText.trim();
    if (selectedRoutine && name) renameRoutine(selectedRoutine.id, name);
    setRenaming(false);
  };

  // --- TELA DE MODELOS PRONTOS ---
  if (showTemplates) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
          <button onClick={() => setShowTemplates(false)} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">MODELOS PRONTOS</h1>
        </header>

        <main className="p-4 space-y-4">
          <div className="bg-primary/10 border border-primary/40 p-4 flex gap-3">
            <Info size={20} className="text-primary shrink-0 mt-0.5" />
            <div className="text-sm space-y-2">
              <p className="font-bold text-text-main">Feitos para quem está começando agora.</p>
              <p className="text-text-muted">
                São um ponto de partida, não um treino personalizado. Eles não substituem um personal trainer
                ou um profissional de Educação Física.
              </p>
              <p className="text-text-muted">
                Comece com cargas leves e foque na execução correta. Pare se sentir dor. Se você tem dúvida
                de como fazer um exercício, ou tem lesão ou algum problema de saúde, procure um profissional antes.
              </p>
              <p className="text-text-muted">Depois de adicionar, você pode trocar, apagar e incluir exercícios na ficha.</p>
            </div>
          </div>

          {TEMPLATE_PLANS.map((plan) => (
            <div key={plan.id} className="bg-surface border border-surface/50 p-4 space-y-3">
              <div>
                <h2 className="font-heading text-2xl text-text-main leading-none">{plan.name}</h2>
                <span className="text-xs text-primary font-bold">{plan.frequency}</span>
              </div>
              <p className="text-sm text-text-muted">{plan.description}</p>
              <div className="space-y-2">
                {plan.routines.map((r) => (
                  <div key={r.name} className="bg-background border border-surface/50 p-3">
                    <span className="block font-heading text-lg text-text-main leading-none">{r.name}</span>
                    <span className="block text-xs text-text-muted mt-1">
                      {r.exercises.map((e) => e.name).join(' · ')}
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => handleAddPlan(plan)}
                className="w-full bg-primary text-background font-heading text-lg py-3 uppercase tracking-wider active:scale-[0.98] transition-transform"
              >
                ADICIONAR ÀS MINHAS FICHAS
              </button>
            </div>
          ))}
        </main>
      </div>
    );
  }

  // --- TELA DE GERENCIAR TREINOS (Lista) ---
  if (!selectedRoutine && !isCreating) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/')} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">SUAS FICHAS</h1>
          </div>
          <button onClick={() => setIsCreating(true)} className="p-2 bg-primary text-background active:scale-95">
            <Plus size={24} />
          </button>
        </header>

        <main className="p-4 space-y-4">
          {routines.length === 0 ? (
            <div className="text-center p-8 border border-dashed border-surface/50 mt-4">
              <Dumbbell size={48} className="text-surface/80 mx-auto mb-4" />
              <p className="text-text-muted mb-4">Você ainda não tem nenhuma ficha.</p>
              <button onClick={() => setIsCreating(true)} className="bg-primary text-background font-heading text-lg py-2 px-6 uppercase">
                CRIAR PRIMEIRA FICHA
              </button>
              <button onClick={() => setShowTemplates(true)} className="mt-3 mx-auto flex items-center gap-2 border border-primary/50 text-primary font-heading text-lg py-2 px-6 uppercase active:bg-primary/10">
                <ClipboardList size={20} /> MODELOS PRONTOS
              </button>
            </div>
          ) : (
            <>
              {routines.map(routine => (
                <div key={routine.id} className="bg-surface border border-surface/50 p-4 flex items-center justify-between active:bg-surface/80 cursor-pointer" onClick={() => setCurrentRoutineId(routine.id)}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-background flex items-center justify-center border border-surface/50">
                      <Dumbbell size={20} className={routine.id === activeRoutineId ? "text-primary" : "text-text-muted"} />
                    </div>
                    <div>
                      <h3 className="font-heading text-xl text-text-main leading-none">{routine.name}</h3>
                      <span className="text-xs text-text-muted">{routine.exercises.length} exercícios</span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-text-muted" />
                </div>
              ))}
              
              {/* Botão Extra para criar nova ficha */}
              <button 
                onClick={() => setIsCreating(true)}
                className="w-full p-4 border border-dashed border-primary/50 text-primary font-heading text-lg uppercase tracking-wider flex items-center justify-center gap-2 active:bg-primary/10 transition-colors mt-4"
              >
                <Plus size={20} /> NOVA FICHA
              </button>
              <button
                onClick={() => setShowTemplates(true)}
                className="w-full p-4 border border-dashed border-surface text-text-muted font-heading text-lg uppercase tracking-wider flex items-center justify-center gap-2 active:bg-surface/50 transition-colors"
              >
                <ClipboardList size={20} /> MODELOS PRONTOS (INICIANTES)
              </button>
            </>
          )}
        </main>
      </div>
    );
  }

  // --- TELA DE NOVO TREINO ---
  if (isCreating) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center gap-4">
          <button onClick={() => setIsCreating(false)} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-heading text-primary uppercase tracking-wider">NOVA FICHA</h1>
        </header>
        <main className="p-4">
          <div className="bg-surface border border-surface/50 p-6">
            <h2 className="font-heading text-2xl text-text-main mb-4">NOME DO TREINO</h2>
            <input 
              type="text" 
              placeholder="Ex: Treino A, Peito e Tríceps..."
              value={routineName}
              onChange={(e) => setRoutineName(e.target.value)}
              className="w-full bg-background border border-surface/50 p-4 text-text-main font-heading text-xl outline-none focus:border-primary mb-4"
            />
            <button 
              onClick={handleCreateRoutine}
              className="w-full bg-primary text-background font-heading text-xl py-3 uppercase tracking-wider active:scale-[0.98] transition-transform"
            >
              CONTINUAR
            </button>
          </div>
        </main>
      </div>
    );
  }

  // --- TELA DE EDITAR EXERCÍCIOS ---
  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-10 bg-background/95 backdrop-blur-md p-4 border-b border-surface flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => { setRenaming(false); setNoteEditId(null); setCurrentRoutineId(null); }} className="p-2 bg-surface border border-surface/50 text-text-muted active:scale-95">
            <ArrowLeft size={24} />
          </button>
          {renaming ? (
            <div className="flex items-center gap-2 min-w-0">
              <input
                autoFocus
                value={renameText}
                onChange={(e) => setRenameText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') saveRename(); }}
                className="w-40 min-w-0 bg-background border border-primary p-1 text-xl font-heading text-primary uppercase outline-none"
              />
              <button onClick={saveRename} aria-label="Salvar nome" className="p-2 bg-primary text-background active:scale-95"><Check size={18} /></button>
            </div>
          ) : (
            <button onClick={startRename} aria-label="Renomear ficha" className="flex items-center gap-2 min-w-0 text-left">
              <h1 className="text-2xl font-heading text-primary uppercase tracking-wider truncate max-w-[180px]">
                {selectedRoutine?.name}
              </h1>
              <Pencil size={16} className="text-text-muted shrink-0" />
            </button>
          )}
        </div>
        <button onClick={() => {
            if(selectedRoutine) {
              deleteRoutine(selectedRoutine.id);
              setCurrentRoutineId(null);
            }
          }} 
          className="p-2 text-red-500/70 active:scale-95"
        >
          <Trash2 size={24} />
        </button>
      </header>

      <main className="p-4 space-y-6">
        <div className="bg-surface border border-surface/50 p-4">
          <h2 className="font-heading text-xl text-text-main mb-3">ADICIONAR EXERCÍCIO</h2>
          
          <input 
            type="text" 
            placeholder="Nome do exercício"
            value={exName}
            onChange={(e) => setExName(e.target.value)}
            className="w-full bg-background border border-surface/50 p-3 text-text-main font-heading text-lg outline-none focus:border-primary mb-3"
          />
          
          <div className="flex gap-3 mb-4">
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">SÉRIES</label>
              <input type="number" value={exSets} onChange={(e) => setExSets(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">REPS</label>
              <input type="number" value={exReps} onChange={(e) => setExReps(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
            </div>
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">DESCANSO(S)</label>
              <input type="number" value={exRest} onChange={(e) => setExRest(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
            </div>
          </div>

          <button onClick={handleAddExercise} className="w-full bg-primary text-background font-heading text-lg py-3 flex items-center justify-center gap-2 uppercase tracking-wider active:scale-[0.98] transition-transform">
            <Plus size={20} /> ADICIONAR
          </button>
        </div>

        <div>
          <h3 className="font-heading text-xl text-text-main mb-3">EXERCÍCIOS DA FICHA</h3>
          {selectedRoutine?.exercises.length === 0 ? (
            <div className="bg-surface border border-dashed border-surface/50 p-6 text-center text-text-muted">Nenhum exercício adicionado.</div>
          ) : (
            <div className="space-y-2">
              {selectedRoutine?.exercises.map((ex, i) => (
                <div key={ex.id} className="bg-surface border border-surface/50 p-3">
                  <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 shrink-0 bg-background flex items-center justify-center border border-surface/50"><Dumbbell size={14} className="text-primary" /></div>
                    <div className="min-w-0">
                      <span className="block font-bold text-text-main">{ex.name}</span>
                      <span className="text-xs text-text-muted">{ex.sets} séries x {ex.reps} reps • {ex.restTime}s descanso</span>
                    </div>
                  </div>
                  <div className="flex items-center shrink-0">
                    <div className="flex flex-col">
                      <button onClick={() => selectedRoutine && moveExercise(selectedRoutine.id, ex.id, -1)} disabled={i === 0} aria-label="Subir exercício" className="px-2 py-0.5 text-text-muted disabled:opacity-20 active:scale-95"><ChevronUp size={18} /></button>
                      <button onClick={() => selectedRoutine && moveExercise(selectedRoutine.id, ex.id, 1)} disabled={i === exerciseCount - 1} aria-label="Descer exercício" className="px-2 py-0.5 text-text-muted disabled:opacity-20 active:scale-95"><ChevronDown size={18} /></button>
                    </div>
                    <button onClick={() => openNote(ex)} aria-label="Editar exercício" className={`p-2 active:scale-95 ${ex.note ? 'text-primary' : 'text-text-muted'}`}><Pencil size={18} /></button>
                    <button onClick={() => selectedRoutine && removeExercise(selectedRoutine.id, ex.id)} className="p-2 text-red-500/70 active:scale-95"><Trash2 size={18} /></button>
                  </div>
                  </div>
                  {noteEditId === ex.id ? (
                    <div className="mt-3 space-y-2">
                      <label className="block text-[10px] font-bold text-text-muted tracking-widest">NOME DO EXERCÍCIO</label>
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="w-full bg-background border border-surface/50 p-3 text-text-main font-heading text-lg outline-none focus:border-primary"
                      />
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">SÉRIES</label>
                          <input type="number" inputMode="numeric" value={editSets} onChange={(e) => setEditSets(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">REPS</label>
                          <input type="number" inputMode="numeric" value={editReps} onChange={(e) => setEditReps(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-[10px] font-bold text-text-muted tracking-widest mb-1">DESCANSO(S)</label>
                          <input type="number" inputMode="numeric" value={editRest} onChange={(e) => setEditRest(e.target.value)} className="w-full bg-background border border-surface/50 p-2 text-text-main font-heading text-xl text-center outline-none focus:border-primary" />
                        </div>
                      </div>
                      <label className="block text-[10px] font-bold text-text-muted tracking-widest">ANOTAÇÃO</label>
                      <textarea
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        placeholder="Ex: banco no furo 4, cotovelo junto do corpo..."
                        rows={3}
                        maxLength={300}
                        className="w-full bg-background border border-surface/50 p-3 text-sm text-text-main outline-none focus:border-primary resize-none"
                      />
                      <div className="flex gap-2">
                        <button onClick={saveNote} className="flex-1 bg-primary text-background font-heading text-lg py-2 uppercase">SALVAR</button>
                        <button onClick={() => setNoteEditId(null)} className="flex-1 bg-background border border-surface/50 text-text-muted font-heading text-lg py-2 uppercase">CANCELAR</button>
                      </div>
                    </div>
                  ) : ex.note ? (
                    <p onClick={() => openNote(ex)} className="mt-3 text-sm text-text-muted bg-background border border-surface/50 p-2 whitespace-pre-wrap">{ex.note}</p>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>

        <button onClick={() => {
            if (selectedRoutine) {
              setActiveRoutine(selectedRoutine.id);
              navigate('/');
            }
          }}
          className="w-full bg-green-500 text-background font-heading text-xl py-4 flex items-center justify-center gap-2 uppercase tracking-wider active:scale-[0.98] transition-transform mt-6"
        >
          <CheckCircle2 size={24} /> DEFINIR COMO ATIVO
        </button>
      </main>
    </div>
  );
}
