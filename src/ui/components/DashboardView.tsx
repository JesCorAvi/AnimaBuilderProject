import * as React from 'react';
import {
  Copy,
  Download,
  Play,
  Plus,
  Search,
  Sparkles,
  Swords,
  Trash2,
  Upload,
  Wand2,
} from 'lucide-react';
import { createBlankCharacter, createStarterPresets } from '@/engine';
import { computeCached, useCharacterStore } from '@/store/useCharacterStore';
import { Badge, Button, Card, CardContent, Input } from '@/ui/primitives/ui';
import { ModalDialog } from '@/ui/primitives/Dialog';

function triggerDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

export function DashboardView() {
  const {
    characters,
    activeId,
    selectCharacter,
    createCharacter,
    duplicateCharacterById,
    deleteCharacter,
    exportCharacterByIdJson,
    importJson,
    setWizardOpen,
  } = useCharacterStore();

  const [query, setQuery] = React.useState('');
  const [importError, setImportError] = React.useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return characters;
    return characters.filter((c) => {
      const cats = c.categorias.map((x) => x.nombre).join(' ');
      return `${c.general.nombre} ${c.general.raza} ${c.general.nephilim} ${cats} ${c.general.jugador} ${c.general.campana}`
        .toLowerCase()
        .includes(q);
    });
  }, [characters, query]);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      await importJson(text);
      setImportError(null);
    } catch (err: unknown) {
      setImportError(err instanceof Error ? err.message : 'Archivo JSON inválido.');
    }
  };

  const deleteTarget = characters.find((c) => c.id === confirmDeleteId);

  return (
    <div className="max-w-6xl mx-auto space-y-6 py-2">
      {/* Cabecera estilo Nivel20 */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
            Mis Personajes
          </h1>
          <p className="text-sm text-muted mt-1">
            {characters.length} ficha(s) guardada(s) en este navegador · Fidelidad matemática a{' '}
            <span className="font-mono text-xs">Ficha Anima v8.7.0.xlsm</span>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={(e) => void handleImportFile(e)}
            className="hidden"
            aria-label="Importar archivo JSON de personaje"
          />
          <Button variant="outline" size="md" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Importar JSON
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => void createCharacter(createBlankCharacter(), 'principal')}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ficha en blanco
          </Button>
          <Button size="md" onClick={() => setWizardOpen(true)}>
            <Wand2 className="h-4 w-4" aria-hidden="true" />
            Nuevo personaje
          </Button>
        </div>
      </div>

      {importError && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          No se pudo importar la ficha: {importError}
        </div>
      )}

      {/* Buscador + Presets discretos */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-60 max-w-md">
          <Search
            className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, raza, categoría o campaña..."
            className="pl-9 bg-surface"
            aria-label="Buscar personajes"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted hidden sm:inline">Ejemplos rápidos:</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const presets = createStarterPresets();
              void createCharacter(presets[0], 'principal');
            }}
          >
            <Swords className="h-3.5 w-3.5" aria-hidden="true" />
            Guerrero
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              const presets = createStarterPresets();
              void createCharacter(presets[1], 'principal');
            }}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Hechicera
          </Button>
        </div>
      </div>

      {/* Cuadrícula respirable de tarjetas */}
      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-4">
            <p className="text-sm text-muted">No se encontraron personajes con ese criterio.</p>
            <Button onClick={() => setWizardOpen(true)}>
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              Crear personaje guiado
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((pj) => {
            const c = computeCached(pj);
            const isSelected = pj.id === activeId;
            return (
              <Card
                key={pj.id}
                className={`group flex flex-col justify-between transition-colors ${
                  isSelected ? 'border-primary/60' : 'hover:border-border-strong'
                }`}
              >
                <CardContent className="p-5 space-y-4">
                  {/* Avatar + título */}
                  <div className="flex items-start gap-4">
                    {pj.general.retratoDataUrl ? (
                      <img
                        src={pj.general.retratoDataUrl}
                        alt={`Retrato de ${pj.general.nombre}`}
                        className="h-14 w-14 rounded-xl object-cover shrink-0 bg-surface-elevated"
                      />
                    ) : (
                      <div className="h-14 w-14 rounded-xl bg-primary-soft text-primary flex items-center justify-center font-display text-xl font-bold shrink-0">
                        {(pj.general.nombre || '?').slice(0, 1).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-bold text-foreground truncate">
                        {c.resumen.nombre}
                      </h2>
                      <p className="text-xs text-muted truncate mt-0.5">
                        {pj.general.raza}
                        {pj.general.nephilim ? ` · ${pj.general.nephilim}` : ''}
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-2">
                        <Badge variant="primary">Nv {c.resumen.nivelTexto}</Badge>
                        <span className="text-xs text-muted truncate">{c.resumen.categoriasTexto}</span>
                      </div>
                    </div>
                  </div>

                  {/* Línea limpia de estadísticas (sin sub-cajas con bordes) */}
                  <dl className="grid grid-cols-4 gap-2 py-3 border-y border-border text-center">
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">PV</dt>
                      <dd className="text-base font-bold tabular-nums text-danger mt-0.5">{c.char.pv.total}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">Turno</dt>
                      <dd className="text-base font-bold tabular-nums text-foreground mt-0.5">{c.char.turnoNatural.total}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">HA</dt>
                      <dd className="text-base font-bold tabular-nums text-foreground mt-0.5">{c.dev.primarias.HA.total}</dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">PDs</dt>
                      <dd
                        className={`text-base font-bold tabular-nums mt-0.5 ${
                          c.dev.pdLibres < 0 ? 'text-danger' : 'text-success'
                        }`}
                      >
                        {c.dev.pdLibres}
                      </dd>
                    </div>
                  </dl>

                  {c.warnings.length > 0 && (
                    <div className="text-xs text-warning font-medium">
                      {c.warnings.length} aviso(s) de reglas pendiente(s)
                    </div>
                  )}

                  {/* Acciones */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Button size="sm" onClick={() => selectCharacter(pj.id, 'principal')}>
                        Abrir
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => selectCharacter(pj.id, 'partida')}
                      >
                        <Play className="h-3.5 w-3.5" aria-hidden="true" />
                        Partida
                      </Button>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Duplicar personaje"
                        aria-label={`Duplicar ${pj.general.nombre}`}
                        onClick={() => void duplicateCharacterById(pj.id)}
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Exportar JSON"
                        aria-label={`Exportar ${pj.general.nombre} a JSON`}
                        onClick={() => {
                          const raw = exportCharacterByIdJson(pj.id);
                          if (raw) {
                            const safeName =
                              pj.general.nombre.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_') || 'personaje';
                            triggerDownload(`${safeName}.anima.json`, raw);
                          }
                        }}
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        title="Eliminar personaje"
                        aria-label={`Eliminar ${pj.general.nombre}`}
                        onClick={() => setConfirmDeleteId(pj.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-danger" aria-hidden="true" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={Boolean(deleteTarget)}
        onClose={() => setConfirmDeleteId(null)}
        title="Confirmar eliminación"
        className="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-foreground">
            ¿Eliminar permanentemente la ficha de <strong>{deleteTarget?.general.nombre}</strong>? Puedes
            exportarla a JSON antes de borrarla.
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" autoFocus onClick={() => setConfirmDeleteId(null)}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (confirmDeleteId) void deleteCharacter(confirmDeleteId);
                setConfirmDeleteId(null);
              }}
            >
              Eliminar ficha
            </Button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
