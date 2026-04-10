import { useState } from 'react';

interface Coffee {
  id: string;
  name: string;
  name_ko: string;
  roaster: string;
  compositeScore: number;
  tastingNotes: string[];
  tastingNotes_ko: string[];
  roastLevel: string;
  process: string;
  bestFor: string[];
  recommendedFor: string[];
  priceTier: string;
  pricePerCupKRW?: number;
  heroImage: string;
  scores: { acidity: number; body: number; sweetness: number; balance: number };
}

interface Props {
  coffees: Coffee[];
  locale: 'ko' | 'en';
}

const labels = {
  ko: {
    title: '취향으로 필터링',
    roast: '로스트 레벨',
    process: '가공법',
    brew: '추출 방법',
    price: '가격대',
    forYou: '나에게 맞는',
    reset: '초기화',
    results: (n: number) => `${n}개 커피 표시 중`,
    roastLabels: { light: '라이트', 'light-medium': '라이트-미디엄', medium: '미디엄', 'medium-dark': '미디엄-다크', dark: '다크' },
    processLabels: { washed: '워시드', natural: '내추럴', honey: '허니', anaerobic: '혐기성', 'wet-hulled': '웻 헐드' },
    brewLabels: { espresso: '에스프레소', 'pour-over': '푸어오버', 'cold-brew': '콜드브루', 'french-press': '프렌치프레스', aeropress: '에어로프레스', 'moka-pot': '모카포트' },
    priceLabels: { everyday: '일상용', premium: '프리미엄', specialty: '스페셜티', rare: '희귀' },
    forLabels: { beginners: '입문자', 'milk-drinks': '밀크 드링크', 'black-coffee': '블랙커피', 'espresso-lovers': '에스프레소 마니아', 'fruit-forward': '과일향 선호', 'chocolate-lovers': '초콜릿 선호' },
    scoreLabel: (s: number) => s >= 90 ? '최상급' : s >= 85 ? '우수' : '양호',
  },
  en: {
    title: 'Filter by Preference',
    roast: 'Roast Level',
    process: 'Process',
    brew: 'Brew Method',
    price: 'Price Tier',
    forYou: 'Recommended For',
    reset: 'Reset',
    results: (n: number) => `Showing ${n} coffees`,
    roastLabels: { light: 'Light', 'light-medium': 'Light-Medium', medium: 'Medium', 'medium-dark': 'Medium-Dark', dark: 'Dark' },
    processLabels: { washed: 'Washed', natural: 'Natural', honey: 'Honey', anaerobic: 'Anaerobic', 'wet-hulled': 'Wet-Hulled' },
    brewLabels: { espresso: 'Espresso', 'pour-over': 'Pour-Over', 'cold-brew': 'Cold Brew', 'french-press': 'French Press', aeropress: 'AeroPress', 'moka-pot': 'Moka Pot' },
    priceLabels: { everyday: 'Everyday', premium: 'Premium', specialty: 'Specialty', rare: 'Rare' },
    forLabels: { beginners: 'Beginners', 'milk-drinks': 'Milk Drinks', 'black-coffee': 'Black Coffee', 'espresso-lovers': 'Espresso Lovers', 'fruit-forward': 'Fruit-Forward', 'chocolate-lovers': 'Chocolate Lovers' },
    scoreLabel: (s: number) => s >= 90 ? 'Exceptional' : s >= 85 ? 'Excellent' : 'Very Good',
  },
};

function Tag({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
        active
          ? 'bg-roast-800 text-cream-50 border-roast-800'
          : 'bg-white text-roast-600 border-roast-300 hover:border-roast-500'
      }`}
    >
      {label}
    </button>
  );
}

export default function FilterPanel({ coffees, locale }: Props) {
  const l = labels[locale];
  const [roast, setRoast] = useState<string[]>([]);
  const [process, setProcess] = useState<string[]>([]);
  const [brew, setBrew] = useState<string[]>([]);
  const [price, setPrice] = useState<string[]>([]);
  const [forYou, setForYou] = useState<string[]>([]);

  function toggle(arr: string[], setArr: (a: string[]) => void, val: string) {
    setArr(arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val]);
  }

  const filtered = coffees.filter(c => {
    if (roast.length && !roast.includes(c.roastLevel)) return false;
    if (process.length && !process.includes(c.process)) return false;
    if (brew.length && !c.bestFor.some(b => brew.includes(b))) return false;
    if (price.length && !price.includes(c.priceTier)) return false;
    if (forYou.length && !c.recommendedFor.some(f => forYou.includes(f))) return false;
    return true;
  });

  const hasFilter = roast.length || process.length || brew.length || price.length || forYou.length;

  function getScoreColor(score: number) {
    if (score >= 90) return '#c9a227';
    if (score >= 85) return '#a8a9ad';
    return '#5a9e50';
  }

  return (
    <div>
      {/* Filter Panel */}
      <div className="bg-cream-50 border border-roast-200 rounded-xl p-5 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-roast-800">{l.title}</h3>
          {hasFilter && (
            <button
              onClick={() => { setRoast([]); setProcess([]); setBrew([]); setPrice([]); setForYou([]); }}
              className="text-xs text-roast-400 hover:text-roast-700"
            >
              {l.reset}
            </button>
          )}
        </div>

        <div className="space-y-4">
          {/* Roast */}
          <div>
            <p className="text-xs text-roast-400 uppercase tracking-wide mb-2">{l.roast}</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(l.roastLabels).map(([k, v]) => (
                <Tag key={k} label={v} active={roast.includes(k)} onClick={() => toggle(roast, setRoast, k)} />
              ))}
            </div>
          </div>

          {/* Process */}
          <div>
            <p className="text-xs text-roast-400 uppercase tracking-wide mb-2">{l.process}</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(l.processLabels).map(([k, v]) => (
                <Tag key={k} label={v} active={process.includes(k)} onClick={() => toggle(process, setProcess, k)} />
              ))}
            </div>
          </div>

          {/* Brew */}
          <div>
            <p className="text-xs text-roast-400 uppercase tracking-wide mb-2">{l.brew}</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(l.brewLabels).map(([k, v]) => (
                <Tag key={k} label={v} active={brew.includes(k)} onClick={() => toggle(brew, setBrew, k)} />
              ))}
            </div>
          </div>

          {/* For You */}
          <div>
            <p className="text-xs text-roast-400 uppercase tracking-wide mb-2">{l.forYou}</p>
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(l.forLabels).map(([k, v]) => (
                <Tag key={k} label={v} active={forYou.includes(k)} onClick={() => toggle(forYou, setForYou, k)} />
              ))}
            </div>
          </div>
        </div>

        <p className="text-xs text-roast-400 mt-4">{l.results(filtered.length)}</p>
      </div>

      {/* Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map(coffee => {
          const name = locale === 'ko' ? coffee.name_ko : coffee.name;
          const notes = locale === 'ko' ? coffee.tastingNotes_ko : coffee.tastingNotes;
          const scoreColor = getScoreColor(coffee.compositeScore);
          const scoreLabel = l.scoreLabel(coffee.compositeScore);
          return (
            <a
              key={coffee.id}
              href={`/recommendations/${coffee.id}/`}
              className="block bg-white rounded-xl border border-roast-100 shadow-sm hover:shadow-md transition-shadow p-5"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1 pr-3">
                  <h3 className="font-semibold text-roast-800 text-sm leading-tight">{name}</h3>
                  <p className="text-xs text-roast-400 mt-0.5">{coffee.roaster}</p>
                </div>
                <div
                  className="rounded-full w-12 h-12 flex flex-col items-center justify-center text-white shrink-0"
                  style={{ background: scoreColor }}
                >
                  <span className="text-sm font-bold leading-none">{coffee.compositeScore}</span>
                  <span className="text-xs leading-none opacity-90" style={{ fontSize: '9px' }}>{scoreLabel}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-1 mb-3">
                {notes.slice(0, 3).map(n => (
                  <span key={n} className="text-xs bg-grove-50 text-grove-700 border border-grove-200 px-2 py-0.5 rounded-full">{n}</span>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-roast-500">
                <span>{l.roastLabels[coffee.roastLevel as keyof typeof l.roastLabels] || coffee.roastLevel}</span>
                <span>{l.processLabels[coffee.process as keyof typeof l.processLabels] || coffee.process}</span>
                {coffee.pricePerCupKRW && <span>~{coffee.pricePerCupKRW.toLocaleString()}원</span>}
              </div>
            </a>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-roast-400">
            <div className="text-4xl mb-3">☕</div>
            <p>{locale === 'ko' ? '조건에 맞는 커피가 없습니다' : 'No coffees match your filters'}</p>
          </div>
        )}
      </div>
    </div>
  );
}
