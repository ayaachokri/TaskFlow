import React, { useMemo, useState } from 'react';
import { ScrollView, SectionList, TextInput, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useTasks } from '../hooks/useTasks';
import { localize } from '../utils/messages';
import { useTranslation } from '../hooks/useTranslation';
import { useTaskActions } from '../hooks/useTaskActions';
import { Task } from '../types/task';
import { RootStackParamList } from '../navigation/types';
import { TranslationKey } from '../constants/translations';
import { getTotalCompleted, getCurrentStreak } from '../utils/stats';
import { localeFor } from '../utils/dates';
import { buildSections, TaskBucket, TaskFilter, TaskSection, TaskSort, todayProgress } from '../utils/taskGroups';
import TaskCard from '../components/TaskCard';
import PixelSprout from '../components/PixelSprout';
import WeekStrip from '../components/WeekStrip';
import PixelArt from '../components/PixelArt';
import { useSettings } from '../hooks/useSettings';
import { stageFor } from '../utils/garden';
import { searchTasks } from '../utils/search';
import { CATEGORIES } from '../constants/categories';
import { Card, Chip, EmptyState, Icon, IconButton, ProgressRing, Screen, Skeleton, Sticker, Text, space, BORDER } from '../design';

const FILTERS: { id: TaskFilter; label: TranslationKey }[] = [
  { id: 'all', label: 'filterAll' },
  { id: 'today', label: 'filterToday' },
  { id: 'upcoming', label: 'filterUpcoming' },
  { id: 'anytime', label: 'filterAnytime' },
  { id: 'done', label: 'filterDone' },
];

const BUCKET_LABEL: Record<TaskBucket, TranslationKey> = {
  overdue: 'overdue',
  today: 'filterToday',
  upcoming: 'filterUpcoming',
  anytime: 'filterAnytime',
  done: 'filterDone',
};

export default function HomeScreen() {
  const { palette } = useTheme();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { t, language } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { tasks, history, loading, error } = useTasks();
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [sort, setSort] = useState<TaskSort>('priority');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  const { done, total } = useMemo(() => todayProgress(tasks), [tasks]);
  const streak = useMemo(() => getCurrentStreak(history), [history]);
  const sections = useMemo(() => buildSections(searchTasks(tasks, query, category), filter, sort), [tasks, query, category, filter, sort]);

  const bucketColor: Record<TaskBucket, string> = {
    overdue: palette.coral,
    today: palette.primary,
    upcoming: palette.sky,
    anytime: palette.lilac,
    done: palette.mint,
  };

  const { handleToggle, handlePress, handleDelete } = useTaskActions();

  // ---- header copy ----
  const hour = new Date().getHours();
  const greeting = t(hour < 5 ? 'goodNight' : hour < 12 ? 'goodMorning' : hour < 18 ? 'goodAfternoon' : 'goodEvening');
  const firstName = (user?.displayName || '').trim().split(' ')[0];
  const dateLine = new Date().toLocaleDateString(localeFor(language), { weekday: 'long', month: 'long', day: 'numeric' });

  const left = total - done;
  const motivation =
    total === 0 ? t('motivEmpty')
    : left === 0 ? t('motivAllDone')
    : left === 1 ? t('motivOneLeft')
    : streak >= 3 ? t('motivStreak')
    : t('motivLeft').replace('{n}', String(left));

  const header = (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: space.lg }}>
        <View style={{ flex: 1, paddingRight: space.md }}>
          <Text variant="label" tone="muted">{dateLine}</Text>
          <Text variant="h1" accessibilityRole="header" style={{ marginTop: space.xs }}>
            {greeting}{firstName ? `, ${firstName}` : ''}
          </Text>
          <Text variant="small" tone="muted">{t('tagline')}</Text>
        </View>
        <IconButton icon="sliders" label={t('settings')} onPress={() => navigation.navigate('Settings')} />
      </View>

      <Card padding={space.lg} style={{ marginBottom: space.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
          <ProgressRing
            size={112}
            stroke={13}
            progress={total === 0 ? 0 : done / total}
            color={palette.primary}
            trackColor={palette.primarySoft}
          >
            <Text variant="h1">{total === 0 ? '–' : `${done}/${total}`}</Text>
            <Text variant="caption" tone="muted">{total === 0 ? t('nothingPlanned') : t('doneToday')}</Text>
          </ProgressRing>

          <View style={{ flex: 1, gap: space.md }}>
            <PixelSprout />
            <Text variant="h3">{motivation}</Text>
            {streak > 0 && (
              <Sticker
                fill={palette.sun}
                borderRadius={999}
                offset={3}
                style={{ alignSelf: 'flex-start' }}
                faceStyle={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: space.md, paddingVertical: 6 }}
              >
                <Icon name="flame" size={16} color={palette.onSticker} filled />
                <Text variant="caption" tone="onSticker" style={{ fontFamily: 'DMSans_700Bold' }}>
                  {t('streakDays').replace('{n}', String(streak))}
                </Text>
              </Sticker>
            )}
          </View>
        </View>
      </Card>

      <WeekStrip tasks={history} />

      {settings.gardenOnHome !== false && (
        <Card padding={space.md} style={{ marginBottom: space.xl }} onPress={() => navigation.navigate('Garden')} accessibilityLabel={t('garden')}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.lg }}>
            <PixelArt name={`stage${stageFor(getTotalCompleted(history))}`} />
            <Text variant="h3">{t('garden')}</Text>
          </View>
        </Card>
      )}

      <View style={{ flexDirection: 'row', marginBottom: space.md }}>
        <Chip
          label={t('searchTasks')}
          selected={searching}
          onPress={() => {
            if (searching) { setQuery(''); setCategory(null); }
            setSearching(!searching);
          }}
        />
      </View>
      {searching && (
      <View>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder={t('searchTasks')}
        placeholderTextColor={palette.textSecondary}
        accessibilityLabel={t('searchTasks')}
        returnKeyType="search"
        style={{ borderWidth: BORDER, borderColor: palette.ink, borderRadius: 14, backgroundColor: palette.card, color: palette.text, fontFamily: 'DMSans_400Regular', minHeight: 48, paddingHorizontal: space.lg, marginBottom: space.md }}
      />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md }}>
        {CATEGORIES.map((c) => (
          <Chip key={c.id} label={t(c.label)} selected={category === c.id} color={palette.lilac} onPress={() => setCategory(category === c.id ? null : c.id)} />
        ))}
      </View>
      </View>
      )}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -space.xl }}
        contentContainerStyle={{ paddingHorizontal: space.xl, paddingBottom: space.sm, gap: space.sm, alignItems: 'center' }}
      >
        {FILTERS.map((f) => (
          <Chip key={f.id} label={t(f.label)} selected={filter === f.id} onPress={() => setFilter(f.id)} />
        ))}
        <Chip
          icon="filter"
          label={`${t('sortBy')}: ${t(sort === 'priority' ? 'sortPriority' : 'sortDue')}`}
          color={palette.sun}
          selected
          onPress={() => setSort(sort === 'priority' ? 'due' : 'priority')}
        />
      </ScrollView>
    </View>
  );

  const showHeaders = filter === 'all' || sections.length > 1;

  let empty: React.ReactElement | null = null;
  if (loading) {
    empty = (
      <View style={{ gap: space.md, marginTop: space.lg }}>
        <Skeleton /><Skeleton /><Skeleton />
      </View>
    );
  } else if (error) {
    empty = (
      <Card tone="coral" style={{ marginTop: space.lg }}>
        <Text tone="onSticker">{localize(error, t)}</Text>
      </Card>
    );
  } else if (tasks.length === 0) {
    empty = (
      <EmptyState icon="sparkle" title={t('emptyTitle')} body={t('emptyBody')} actionLabel={t('addTask')} onAction={() => navigation.navigate('AddEditTask')} />
    );
  } else {
    empty = <EmptyState icon="filter" title={t('emptyFilteredTitle')} body={t('emptyFilteredBody')} color={palette.sky} />;
  }

  return (
    <Screen tabbed scroll={false}>
      <SectionList<Task, TaskSection>
        sections={loading || error ? [] : sections}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingBottom: space.xl }}
        ListHeaderComponent={header}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={empty}
        renderSectionHeader={({ section }) =>
          showHeaders ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.lg, marginBottom: space.md }}>
              <View style={{ width: 12, height: 12, borderRadius: 4, borderWidth: BORDER, borderColor: palette.ink, backgroundColor: bucketColor[section.bucket] }} />
              <Text variant="label" tone="muted">{t(BUCKET_LABEL[section.bucket])} · {section.data.length}</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TaskCard task={item} onToggle={handleToggle} onPress={handlePress} onDelete={handleDelete} />
        )}
      />
    </Screen>
  );
}
