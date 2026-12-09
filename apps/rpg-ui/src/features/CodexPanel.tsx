import { useState } from 'react';
import { useUiViewModel } from '../runtime/UiViewModelContext';
import { matchesQuery } from '../utils';
import { PanelLayout } from '../components/layout/PanelLayout';
import { Card } from '../components/ui/Card';
import { PanelDetailStack } from '../components/ui/PanelDetailStack';
import { SearchInput } from '../components/ui/SearchInput';
import { SelectionList } from '../components/ui/SelectionList';
import { SidebarMenu } from '../components/ui/SidebarMenu';

type CodexPanelProps = {
  accent: string;
  searchQuery: string;
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
  initialSection?: string;
};

export function CodexPanel({ accent, searchQuery, pinnedIds, onTogglePin, initialSection = 'flora' }: CodexPanelProps) {
  const viewModel = useUiViewModel();
  const codexData = viewModel.codex;
  const atlasItems = viewModel.character.lists.geographicKnowledge ?? [];
  const [activeSection, setActiveSection] = useState(initialSection);
  const [localSearch, setLocalSearch] = useState('');
  const [regionFilter, setRegionFilter] = useState('All Regions');
  const [showDiscoveredOnly, setShowDiscoveredOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Record<string, string>>({
    atlas: atlasItems[0]?.id ?? '',
    flora: codexData.entries.find((item) => item.category === 'flora' && !item.locked)?.id ?? '',
    fauna: codexData.entries.find((item) => item.category === 'fauna')?.id ?? '',
    minerals: codexData.entries.find((item) => item.category === 'minerals')?.id ?? '',
    items: codexData.entries.find((item) => item.category === 'items')?.id ?? '',
    recipes: codexData.entries.find((item) => item.category === 'recipes')?.id ?? '',
    factions: codexData.entries.find((item) => item.category === 'factions')?.id ?? '',
    notes: codexData.entries.find((item) => item.category === 'notes')?.id ?? '',
    spells: codexData.entries.find((item) => item.category === 'spells')?.id ?? '',
    deeds: codexData.entries.find((item) => item.category === 'deeds')?.id ?? '',
    chronicles: codexData.entries.find((item) => item.category === 'chronicles')?.id ?? ''
  });

  const combinedQuery = `${searchQuery} ${localSearch}`.trim();
  const regionScopedSection = !['atlas', 'deeds', 'chronicles', 'spells'].includes(activeSection);
  const activeSectionLabel = codexData.sections.find((section) => section.id === activeSection)?.label ?? 'Codex';
  const searchPlaceholder =
    activeSection === 'atlas'
      ? 'Search known lands, regions, and settlements'
      : activeSection === 'spells'
      ? 'Search entries, compatibility, tags, or hooks'
      : 'Search entries, habitats, uses, or regions';
  const filteredItems = activeSection === 'atlas' ? atlasItems.filter((item) =>
    matchesQuery(combinedQuery, item.title, item.subtitle, item.tags, item.detailSummary)
  ) : codexData.entries.filter((item) => {
    if (item.category !== activeSection) {
      return false;
    }

    if (showDiscoveredOnly && item.locked) {
      return false;
    }

    if (regionScopedSection && regionFilter !== 'All Regions' && !item.tags?.includes(regionFilter)) {
      return false;
    }

    return matchesQuery(combinedQuery, item.title, item.subtitle, item.tags, item.detailSummary);
  });

  const selectedItem =
    filteredItems.find((item) => item.id === selectedIds[activeSection]) ?? filteredItems[0];
  const selectedItemId = selectedItem?.id;
  const geographicDetail = viewModel.character.windowDetails['geographic-knowledge'];
  const windowDetail = activeSection === 'atlas' && geographicDetail
    ? {
        ...geographicDetail,
        title: 'Atlas',
        summary: 'Lands, regions, and settlements known to this character.',
        groups: geographicDetail.groups
          .filter((group) => group.title === 'Standard Fields')
          .map((group) => ({ ...group, title: 'Known Places' }))
      }
    : codexData.windowDetails[activeSection];
  const primaryDetail = selectedItem
    ? {
        title: selectedItem.detailTitle ?? selectedItem.title,
        summary: selectedItem.detailSummary ?? 'No detail available.',
        groups: selectedItem.detailGroups ?? []
      }
    : undefined;

  return (
    <PanelLayout
      leftSidebar={
        <SidebarMenu
          title="Codex"
          items={codexData.sections}
          activeId={activeSection}
          onChange={setActiveSection}
          accent={accent}
        />
      }
      mainContent={
        <div className="panel-scroll h-full space-y-4 overflow-auto">
          <Card title="Search and Filters" accent={accent}>
            <div className="space-y-4">
              <SearchInput
                value={localSearch}
                onChange={setLocalSearch}
                placeholder={searchPlaceholder}
              />
              <div className="flex flex-wrap gap-2">
                {activeSection !== 'spells' && activeSection !== 'atlas' ? (
                  <button
                    type="button"
                    onClick={() => setShowDiscoveredOnly((current) => !current)}
                    className={`rounded-full border px-3 py-2 text-sm ${
                      showDiscoveredOnly
                        ? 'border-white/20 bg-white/10 text-slate-100'
                        : 'border-white/10 bg-white/5 text-slate-300'
                    }`}
                  >
                    {showDiscoveredOnly ? 'Showing discovered only' : 'Include unknown entries'}
                  </button>
                ) : null}
                {regionScopedSection
                  ? codexData.regionFilters.map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setRegionFilter(filter)}
                        className={`rounded-full border px-3 py-2 text-sm ${
                          regionFilter === filter
                            ? 'border-white/20 bg-white/10 text-slate-100'
                            : 'border-white/10 bg-white/5 text-slate-300'
                        }`}
                      >
                        {filter}
                      </button>
                    ))
                  : null}
              </div>
            </div>
          </Card>
          <SelectionList
            title={activeSectionLabel}
            items={filteredItems}
            {...(selectedItemId !== undefined ? { selectedId: selectedItemId } : {})}
            onSelect={(id) =>
              setSelectedIds((current) => ({
                ...current,
                [activeSection]: id
              }))
            }
            pinnedIds={pinnedIds}
            onTogglePin={onTogglePin}
            accent={accent}
            emptyMessage={activeSection === 'atlas' ? 'No known places match the active search.' : 'No codex entries match the active filters.'}
          />
        </div>
      }
      detailPanel={
        <PanelDetailStack
          accent={accent}
          {...(primaryDetail !== undefined ? { primary: primaryDetail } : {})}
          {...(windowDetail !== undefined ? { sectionDetail: windowDetail } : {})}
          emptyTitle="Details"
          emptyMessage="Choose a codex entry to inspect."
        />
      }
    />
  );
}
