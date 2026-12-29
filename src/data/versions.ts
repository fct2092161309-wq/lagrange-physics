import type { TextbookVersionId, TextbookVersionMeta } from '../types/lagrange';

export const TEXTBOOK_VERSIONS: TextbookVersionMeta[] = [
  { id: 'all', label: '全版本最全并集（求同存异）', shortLabel: '全版本并集', stage: 'all', regionHint: '涵盖全国在用初高中全部版本' },
  { id: 'junior-pep', label: '初中 · 人教版（人民教育出版社）', shortLabel: '初中人教版', stage: 'junior', regionHint: '全国通用主版本' },
  { id: 'junior-hk', label: '初中 · 沪科版（上海科技出版社）', shortLabel: '初中沪科版', stage: 'junior', regionHint: '安徽/四川/福建/上海等' },
  { id: 'junior-sk', label: '初中 · 苏科版（江苏凤凰科技）', shortLabel: '初中苏科版', stage: 'junior', regionHint: '江苏等' },
  { id: 'junior-bnu', label: '初中 · 北师大版（北京师范大学）', shortLabel: '初中北师大版', stage: 'junior', regionHint: '北京/陕西/甘肃等' },
  { id: 'junior-jk', label: '初中 · 教科版（教育科学出版社）', shortLabel: '初中教科版', stage: 'junior', regionHint: '四川/黑龙江等' },
  { id: 'junior-hy', label: '初中 · 沪粤版（上海科技+广东教育）', shortLabel: '初中沪粤版', stage: 'junior', regionHint: '广东/广西/江西等' },
  { id: 'senior-pep2019', label: '高中 · 人教版（2019新课标）', shortLabel: '高中人教2019', stage: 'senior', regionHint: '全国绝大多数省市' },
  { id: 'senior-lk', label: '高中 · 鲁科版（山东科技出版社）', shortLabel: '高中鲁科版', stage: 'senior', regionHint: '山东/福建/江苏部分等' },
  { id: 'senior-yj', label: '高中 · 粤教版（广东教育出版社）', shortLabel: '高中粤教版', stage: 'senior', regionHint: '广东/广西/海南等' },
  { id: 'senior-hk', label: '高中 · 沪科版（上海科技出版社）', shortLabel: '高中沪科版', stage: 'senior', regionHint: '上海等' },
  { id: 'senior-jk', label: '高中 · 教科版（教育科学出版社）', shortLabel: '高中教科版', stage: 'senior', regionHint: '四川部分等' }
];

export const TEXTBOOK_VERSION_MAP: Record<TextbookVersionId, TextbookVersionMeta> =
  Object.fromEntries(TEXTBOOK_VERSIONS.map((v) => [v.id, v])) as Record<TextbookVersionId, TextbookVersionMeta>;
