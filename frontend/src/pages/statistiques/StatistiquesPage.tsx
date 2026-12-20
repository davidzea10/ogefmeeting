import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { BarRow, StatCard } from '@/components/dashboard/DashboardCharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { obtenirStatistiques } from '@/lib/dashboard-api';
import { LIBELLES_STATUT, LIBELLES_TYPE } from '@/lib/labels';
import type { StatutReunion, TypeReunion } from '@ogefmeeting/shared';
import { useQuery } from '@tanstack/react-query';
import {
  Archive,
  Building2,
  CalendarDays,
  CheckSquare,
  ClipboardList,
  FileText,
  Tags,
} from 'lucide-react';

const COULEURS_STATUT: Record<string, string> = {
  planifiee: 'bg-ogefrem-blue',
  en_cours: 'bg-success',
  en_pause: 'bg-warning',
  cloturee: 'bg-text-muted',
  en_attente_validation: 'bg-warning/80',
  refusee: 'bg-danger',
  archivee: 'bg-text-muted/60',
};

export function StatistiquesPage() {
  const query = useQuery({
    queryKey: ['dashboard', 'statistiques'],
    queryFn: obtenirStatistiques,
  });
  const stats = query.data;
  const maxStatut = Math.max(...Object.values(stats?.reunions_par_statut ?? { n: 0 }), 1);
  const maxType = Math.max(...(stats?.reunions_par_type.map((t) => t.count) ?? [0]), 1);
  const maxDirection = Math.max(
    ...(stats?.reunions_par_direction.map((d) => d.count) ?? [0]),
    1,
  );
  const maxMois = Math.max(...(stats?.reunions_par_mois.map((m) => m.count) ?? [0]), 1);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <Breadcrumbs items={[{ label: 'Statistique' }]} />

      <div>
        <h2 className="text-2xl font-bold text-text">Statistique</h2>
        <p className="text-sm text-text-muted">
          {stats?.portee === 'personnelle'
            ? 'Vos réunions : celles où vous êtes invité(e) ou que vous organisez.'
            : 'Vue globale des réunions, par direction et par type.'}
        </p>
      </div>

      {query.isError && (
        <p className="text-sm text-danger">
          Impossible de charger les statistiques. Réessayez dans un instant.
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={CalendarDays}
          title="Réunions"
          value={stats?.reunions_total}
          loading={query.isLoading}
          href="/reunions"
          meta="Hors archives"
        />
        <StatCard
          icon={ClipboardList}
          title="Planifiées"
          value={stats?.reunions_planifiees}
          loading={query.isLoading}
          href="/reunions?statut=planifiee"
          meta="À tenir"
        />
        <StatCard
          icon={CheckSquare}
          title="Clôturées"
          value={stats?.reunions_cloturees}
          loading={query.isLoading}
          href="/reunions?statut=cloturee"
          meta="Terminées"
        />
        <StatCard
          icon={Archive}
          title="Archivées"
          value={stats?.reunions_archivees}
          loading={query.isLoading}
          href="/archives"
          meta="Hors total actif"
        />
        <StatCard
          icon={CalendarDays}
          title={`Ce mois — ${stats?.mois_libelle ?? ''}`}
          value={stats?.reunions_mois}
          loading={query.isLoading}
          href="/reunions"
          meta="Selon la date prévue"
        />
        <StatCard
          icon={ClipboardList}
          title="En attente"
          value={stats?.reunions_en_attente}
          loading={query.isLoading}
          href="/reunions?statut=en_attente_validation"
          meta="À valider"
        />
        <StatCard
          icon={FileText}
          title="CR validés"
          value={stats?.cr_valides}
          loading={query.isLoading}
          href="/comptes-rendus"
          meta={`${stats?.cr_soumis ?? 0} soumis · ${stats?.cr_brouillons ?? 0} brouillons`}
        />
        <StatCard
          icon={CheckSquare}
          title="Actions ouvertes"
          value={stats?.actions_ouvertes}
          loading={query.isLoading}
          href="/actions"
          meta={
            stats?.actions_en_retard
              ? `${stats.actions_en_retard} en retard`
              : 'Suivi'
          }
        />
      </div>

      {stats && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarDays className="h-4 w-4 text-ogefrem-blue" aria-hidden />
                Réunions par mois
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.reunions_par_mois.map((m) => (
                <BarRow
                  key={m.mois}
                  label={m.libelle}
                  value={m.count}
                  max={maxMois}
                  color="bg-ogefrem-blue"
                />
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ClipboardList className="h-4 w-4 text-ogefrem-blue" aria-hidden />
                Réunions par statut
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {Object.entries(stats.reunions_par_statut).map(([statut, count]) => (
                <BarRow
                  key={statut}
                  label={LIBELLES_STATUT[statut as StatutReunion] ?? statut}
                  value={count}
                  max={maxStatut}
                  color={COULEURS_STATUT[statut] ?? 'bg-ogefrem-blue/70'}
                  href={`/reunions?statut=${statut}`}
                />
              ))}
              {Object.keys(stats.reunions_par_statut).length === 0 && (
                <p className="text-sm text-text-muted">Aucune réunion à afficher.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Tags className="h-4 w-4 text-ogefrem-blue" aria-hidden />
                Réunions par type
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.reunions_par_type.map((t) => (
                <BarRow
                  key={t.type_reunion}
                  label={LIBELLES_TYPE[t.type_reunion as TypeReunion] ?? t.type_reunion}
                  value={t.count}
                  max={maxType}
                  color="bg-ogefrem-blue/80"
                />
              ))}
              {stats.reunions_par_type.length === 0 && (
                <p className="text-sm text-text-muted">Aucun type à afficher.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Building2 className="h-4 w-4 text-ogefrem-blue" aria-hidden />
                Réunions par direction
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {stats.reunions_par_direction.map((d) => (
                <BarRow
                  key={d.direction_id}
                  label={d.code ? `${d.code} — ${d.nom}` : d.nom}
                  value={d.count}
                  max={maxDirection}
                  color="bg-ogefrem-blue/80"
                  href={`/reunions?direction_id=${d.direction_id}`}
                />
              ))}
              {stats.reunions_par_direction.length === 0 && (
                <p className="text-sm text-text-muted">
                  Aucune réunion rattachée à une direction.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
