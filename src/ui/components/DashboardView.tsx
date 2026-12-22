import * as React from 'react';
import {
  Copy,
  Download,
  Heart,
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
import { Badge, Button, Card, CardContent, Input, SectionTitle } from '@/ui/primitives/ui';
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
    <div className="space-y-6">
      <SectionTitle
        icon={<Sparkles className="h-5 w-5 text-primary" aria-hidden="true" />}
        title="Gestor de Personajes"
        subtitle={`${characters.length} ficha(s) guardada(s) localmente en IndexedDB`}
        actions={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleImportFile(e)}
              className="hidden"
              aria-label="Importar archivo JSON de personaje"
            />
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Importar JSON
            </Button>
            <Button variant="secondary" size="sm" onClick={() => void createCharacter(createBlankCharacter(), 'resumen')}>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              En blanco
            </Button>
            <Button size="sm" onClick={() => setWizardOpen(true)}>
              <Wand2 className="h-3.5 w-3.5" aria-hidden="true" />
              Asistente guiado
            </Button>
          </>
        }
      />

      {importError && (
        <div role="alert" className="rounded-lg border border-danger/40 bg-danger/10 px-4 py-2.5 text-xs text-danger">
          No se pudo importar la ficha: {importError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56 max-w-md">
          <Search className="h-4 w-4 text-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre, raza, categoría o campaña..."
            className="pl-9"
            aria-label="Buscar personajes"
          />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const presets = createStarterPresets();
            void createCharacter(presets[0], 'resumen');
          }}
        >
          <Swords className="h-3.5 w-3.5" aria-hidden="true" />
          + Preset Guerrero
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const presets = createStarterPresets();
            void createCharacter(presets[1], 'resumen');
          }}
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          + Preset Hechicera
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <p className="text-sm text-muted">No se encontraron personajes con ese criterio.</p>
            <Button onClick={() => setWizardOpen(true)}>
              <Wand2 className="h-4 w-4" aria-hidden="true" />
              Crear primer personaje
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((pj) => {
            const c = computeCached(pj);
            const isSelected = pj.id === activeId;
            return (
              <Card
                key={pj.id}
                className={isSelected ? 'border-primary ring-1 ring-primary/40 transition-shadow' : 'hover:border-border-strong transition-colors'}
              >
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {pj.general.retratoDataUrl ? (
                        <img
                          src={pj.general.retratoDataUrl}
                          alt={`Retrato de ${pj.general.nombre}`}
                          className="h-12 w-12 rounded-lg object-cover border border-border shrink-0"
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-lg bg-surface-elevated border border-border flex items-center justify-center text-primary font-display text-lg font-bold shrink-0">
                          {(pj.general.nombre || '?').slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="font-semibold text-foreground truncate">{c.resumen.nombre}</h3>
                        <p className="text-xs text-muted truncate">
                          {pj.general.raza}
                          {pj.general.nephilim ? ` · ${pj.general.nephilim}` : ''}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          <Badge variant="primary">Nv {c.resumen.nivelTexto}</Badge>
                          <Badge variant="neutral">{c.resumen.categoriasTexto}</Badge>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 text-center rounded-lg bg-surface-elevated p-2 border border-border/60">
                    <div>
                      <div className="text-[10px] text-muted uppercase">PV</div>
                      <div className="text-xs font-semibold tabular-nums flex items-center justify-center gap-0.5">
                        <Heart className="h-3 w-3 text-danger" aria-hidden="true" />
                        {c.char.pv.total}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted uppercase">HA</div>
                      <div className="text-xs font-semibold tabular-nums">{c.dev.primarias.HA.total}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted uppercase">Zeón</div>
                      <div className="text-xs font-semibold tabular-nums text-magic">{c.magic.zeonMax}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-muted uppercase">Ki</div>
                      <div className="text-xs font-semibold tabular-nums text-ki">{c.ki.kiTotal}</div>
                    </div>
                  </div>

                  {c.warnings.length > 0 && (
                    <div className="flex items-center gap-1.5 text-[11px] text-warning">
                      <span>{c.warnings.length} aviso(s) de reglas activo(s)</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-border">
                    <div className="flex items-center gap-1">
                      <Button size="sm" onClick={() => selectCharacter(pj.id, 'resumen')}>
                        Abrir ficha
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => selectCharacter(pj.id, 'partida')}
                        title="Abrir en Modo Partida"
                      >
                        Partida
                      </Button>
                    </div>
                    <div className="flex items-center gap-1">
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
                            const safeName = pj.general.nombre.replace(/[^a-zA-Z0-9áéíóúÁÉÍÓÚñÑ_-]+/g, '_') || 'personaje';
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
            ¿Eliminar permanentemente la ficha de <strong>{deleteTarget?.general.nombre}</strong> de este navegador?
            Puedes exportarla a JSON antes de borrarla.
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
