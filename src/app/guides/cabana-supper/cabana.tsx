'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowUp, ArrowUpRight, Bookmark, Check, Printer } from 'lucide-react';
import { halfWedges, recipes, type Dish } from './recipes';
import { makePlan } from './plan';
import s from './cabana.module.css';

const main = ['crostini', 'coastal-fire', 'lemon-chicken', 'wedges', 'salad', 'brownies'];
const sides = ['tenderloin', 'chimichurri', 'green-goddess', 'aioli', 'pickled-onions'];
const whole = [...main, 'green-goddess'];
const planKey = 'wwp.cabana.menu.1';
const bookmarksKey = 'wwp.cabana.recipes.1';
const dish = (id: string) => recipes.find(r => r.id === id)!;
const known = (v: unknown): string[] => Array.isArray(v) ? [...new Set(v.filter(id => recipes.some(r => r.id === id)))] : [];
const toggle = (a: string[], x: string) => a.includes(x) ? a.filter(i => i !== x) : [...a, x];
const number = (n: number) => String(n).padStart(2, '0');
const guide = 'https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures';

function jump(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  window.location.hash = id;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', behavior: 'instant' });
}

function Print({ sheet, children }: { sheet?: string; children: string }) {
  function print() {
    const root = document.getElementById('cabana');
    if (!root) return;
    if (sheet) root.dataset.sheet = sheet;
    else delete root.dataset.sheet;
    const one = sheet ? document.getElementById(sheet) : null;
    if (one) one.dataset.print = 'yes';
    window.addEventListener('afterprint', () => {
      delete root.dataset.sheet;
      if (one) delete one.dataset.print;
    }, { once: true });
    window.print();
  }
  return <button type="button" className={s.print} onClick={print}><Printer size={16} aria-hidden />{children}</button>;
}

type MenuProps = {
  half: boolean;
  onHalf: (half: boolean) => void;
  selected: string[];
  included: string[];
  onPick: (id: string) => void;
};

function Batch({ half, onHalf, id }: Pick<MenuProps, 'half' | 'onHalf'> & { id: string }) {
  return (
    <div className={s.batch}>
      <div className={s.pans} role="group" aria-label={id === 'wedges' ? 'Choose the potato batch' : 'Potatoes for the shopping list'} aria-describedby={id+'-note'}>
        <button type="button" aria-pressed={!half} onClick={() => onHalf(false)}>Two pans · Original</button>
        <button type="button" aria-pressed={half} onClick={() => onHalf(true)}>One pan · Half</button>
      </div>
      <p className={s.reset} id={id+'-note'}>Switching batches clears the potato checks. The sauce stays the same.</p>
    </div>
  );
}

function reason(id: string, picks: string[]) {
  const parents = [];
  if (picks.includes('crostini') && ['tenderloin', 'chimichurri', 'aioli', 'pickled-onions'].includes(id)) parents.push('crostini');
  if (picks.includes('salad') && id === 'pickled-onions') parents.push('salad');
  return parents.join(' and ');
}

function Choose({ id, menu }: { id: string; menu: MenuProps }) {
  const fixed = reason(id, menu.selected);
  const picked = menu.selected.includes(id);
  if (fixed && !picked) return <span className={s.with}><Check size={15} aria-hidden />With {fixed}</span>;
  return <button type="button" className={s.pick} aria-label={(picked ? 'Remove ' : 'Add ') + dish(id).title + (picked ? ' from menu' : ' to menu')} onClick={() => menu.onPick(id)}>
    {picked ? <><Check aria-hidden size={15} />{fixed ? 'Keep with ' + fixed : 'In menu'}</> : '+ Add'}
  </button>;
}

function Card({ entry, n, menu, saved, onSave, warning }: {
  entry: Dish; n: number; menu: MenuProps; saved: boolean; onSave: () => void; warning: string;
}) {
  const { id, title, intro, tip, steps, related } = entry;
  const isPotato = id === 'wedges';
  const half = isPotato && menu.half;
  const isSauce = id === 'chimichurri';
  const heading = isSauce ? 'sauce-heading' : id + '-heading';
  const ingredients = half ? halfWedges : entry.ingredients;
  const facts = isPotato ? [half ? '1 sheet pan' : '2 sheet pans', '450°F', '7–10 min parboil', '35–45 min roast'] : entry.facts;
  const portion = half ? '3–4 side portions (estimate)' : entry.yieldText;
  const isMeat = ['crostini', 'tenderloin', 'coastal-fire', 'lemon-chicken'].includes(id);
  return (
    <section id={id} tabIndex={-1} className={s.recipe} aria-labelledby={heading} data-on={menu.included.includes(id)}>
      <p className={s.eyebrow}>The Cabana Supper &nbsp; / &nbsp; {number(n)} &nbsp; · &nbsp; {entry.category}</p>
      <h2 id={heading}>{title}</h2>
      <p className={s.sub}>{intro}</p>
      <div className={s.tools}>
        <Choose id={id} menu={menu} />
        <button type="button" className={s.save} onClick={onSave} aria-pressed={saved}><Bookmark fill={saved ? 'currentColor' : 'none'} size={16} aria-hidden />{saved ? 'Saved here' : 'Save recipe'}</button>
        <Print sheet={id}>{isPotato ? 'Print the wedges' : isSauce ? 'Print the sauce' : 'Print recipe'}</Print>
      </div>
      {warning && <p role="status" className={s.error}>{warning}</p>}
      {isPotato && <><p className={s.pair}>Making both? <a href="#chimichurri">Start with the chimichurri</a>.</p>
        <Batch id="wedges" half={half} onHalf={menu.onHalf} /></>}
      {isSauce && <p className={s.pair}>Once the sauce is ready, <a href="#wedges">go to the wedges</a>.</p>}
      <div aria-live={isPotato ? 'polite' : undefined}>
        <div className={s.facts}><span>{portion}</span>{facts.map(f => <span key={f}>{f}</span>)}</div>
        {half && <p className={s.flag}>Untested half batch. Use one roomy pan and start checking at 35 minutes. For ⅜ tsp of pepper, use ¼ tsp plus ⅛ tsp.</p>}
      </div>
      <div className={s.columns}>
        <div>
          <h3>Ingredients</h3>
          <ul key={half ? 'half' : 'whole'} className={s.list}>
            {ingredients.map(([amount, label], i) => (
              <li key={i}><label><input type="checkbox" /><span><b>{amount}</b> {label}</span></label></li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Method</h3>
          <ol className={s.method}>
            {steps.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </div>
      </div>
      <aside className={s.note}><h3>{isPotato ? 'Two bites' : isSauce ? 'From the supper' : id === 'tenderloin' ? 'Pete’s sous-vide notes' : 'At the table'}</h3><p>{tip}</p></aside>
      {isMeat && <p className={s.source}>Home cooking guidance from <a href={guide}>FoodSafety.gov</a>. Use a food thermometer.</p>}
      {related.length > 0 && <div className={s.relations}>
        <span>Goes with</span>
        {related.map(r => <a key={r} href={'#'+r} data-on={menu.included.includes(r)}>{dish(r).title}</a>)}
      </div>}
      <div className={s.bottom}>
        <a href="#menu"><ArrowUp size={16} aria-hidden /> Back to the menu</a>
        <a href="#shopping">Shopping list <ArrowUpRight size={15} aria-hidden /></a>
      </div>
    </section>
  );
}

export default function Cabana() {
  const [half, setHalf] = useState(false);
  const [selected, setSelected] = useState(whole);
  const [saved, setSaved] = useState<string[]>([]);
  const [status, setStatus] = useState('');
  const [warning, setWarning] = useState('');
  const [stored, setStored] = useState(false);
  const [restored, setRestored] = useState(false);
  const { items, phases, included } = makePlan(selected, half);
  const groups = [...new Set(items.map(item => item.group))];
  const meal = included.length > 0;

  useEffect(() => {
    try {
      const bookmarks = localStorage.getItem(bookmarksKey);
      if (bookmarks) setSaved(known(JSON.parse(bookmarks)));
      const value = localStorage.getItem(planKey);
      if (value) {
        const plan = JSON.parse(value);
        const ids = known(plan?.selected);
        if (ids.length) {
          setSelected(ids);
          setHalf(plan.half === true);
          setStored(true);
          setStatus('Your saved menu is open on this device.');
        }
      }
    } catch { /* The full guide also works when storage is unavailable. */ }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored) return;
    const fragment = window.location.hash;
    if (!['menu', 'shopping', 'timing', ...main, ...sides].includes(fragment.slice(1))) return;
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (entry?.type === 'back_forward') return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash !== fragment) return;
      const target = document.getElementById(fragment.slice(1));
      const heading = target?.querySelector('h2')?.getBoundingClientRect();
      if (target && heading && (heading.top < 55 || heading.bottom > window.innerHeight)) {
        target.scrollIntoView({ block: 'start', behavior: 'instant' });
        target.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [restored]);

  function change(ids: string[], small = half) {
    setSelected(ids);
    setHalf(small);
    setStatus(stored ? 'Your previous menu is saved. Save again to update it.' : '');
  }
  function saveMenu() {
    try {
      localStorage.setItem(planKey, JSON.stringify({ selected, half }));
      setStored(true);
      setStatus('Menu saved in this browser. Reopen this guide here to use it.');
    } catch { setStatus('This browser cannot save the menu. Use Print my menu to keep a PDF.'); }
  }
  function forgetMenu() {
    try {
      localStorage.removeItem(planKey);
      setStored(false);
      setStatus('Saved menu removed. This page still has your selections.');
    } catch { setStatus('Could not remove the saved menu in this browser.'); }
  }
  function bookmark(id: string) {
    const next = toggle(saved, id);
    try {
      localStorage.setItem(bookmarksKey, JSON.stringify(next));
      setSaved(next);
      setWarning('');
    } catch { setWarning(id); }
  }

  const menu = { half, onHalf: (v: boolean) => change(selected, v), selected, included,
    onPick: (id: string) => change(toggle(selected, id)) };
  const list = (ids: string[], title: string) => (
    <div className={s.courseGroup} data-on={ids.some(id => included.includes(id))}>
      <h3 className={s.groupName}>{title}</h3>
      <ol className={s.courses}>
        {ids.map(id => (
          <li key={id} data-on={included.includes(id)}>
            <span aria-hidden="true">{number(recipes.indexOf(dish(id)) + 1)}</span>
            <a href={'#'+id}>{dish(id).title}</a>
            <Choose id={id} menu={menu} />
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <div className={s.guide} id="cabana" data-empty={!meal} data-custom={meal && included.length < recipes.length}>
      <div className={s.trail}>
        <Link href="/explore#explore-collection"><ArrowLeft size={16} aria-hidden /> Explore</Link>
        <span>Kitchen preview</span>
        {meal ? <Print>Print my menu</Print> : <a href="#menu">Choose dishes</a>}
      </div>
      <div className={s.cover}>
        <div className={s.inside}>
          <div className={s.sun} aria-hidden="true" />
          <p className={s.eyebrow}>From the table &nbsp; / &nbsp; August 13, 2026</p>
          <h1>The Cabana <i>Supper</i></h1>
          <p className={s.deck}>Two kinds of chicken over charcoal, three sauces to pass around and a pan of dark chocolate brownies. Make the whole supper or borrow a dish.</p>
        </div>
      </div>
      <nav aria-label="Cabana supper" className={s.nav}>
        <a href="#menu">Menu</a>
        <select aria-label="Jump to a recipe" value="" onChange={e => { if (e.target.value) jump(e.target.value); }}>
          <option value="" disabled>Recipes</option>
          {saved.length > 0 && <optgroup label="Saved here">{saved.map(id => <option value={id} key={id}>{dish(id).title}</option>)}</optgroup>}
          <optgroup label="All recipes">{recipes.map(r => <option key={r.id} value={r.id}>{r.title}</option>)}</optgroup>
        </select>
        <a href="#shopping">Shop</a><a href="#timing">Timing</a>
      </nav>
      <div className={s.paper}>
        <section id="menu" tabIndex={-1} className={s.menu} aria-labelledby="menu-heading">
          <div className={s.menuIntro}>
            <p className={s.eyebrow}>Six dishes &nbsp; / &nbsp; Five preparations</p>
            <h2 id="menu-heading">An evening to borrow from</h2>
            <p>“Nothing here needs to be precious. Build a crostini, skip the bread, drag a potato through a sauce, take both kinds of chicken, and pass everything around.” <i>— Pete</i></p>
            <div className={s.picker}>
              <h3>Make it yours</h3>
              <p>Tap a title to cook. Use the buttons to change your list. Shared sauces and pickles are counted once.</p>
              <div className={s.presets}>
                <button type="button" onClick={() => change(whole, false)}>Whole supper</button>
                <button type="button" onClick={() => change(['wedges', 'chimichurri'], false)}>Wedges &amp; sauce</button>
                <button type="button" onClick={() => change([], false)}>Start empty</button>
              </div>
              {included.includes('wedges') && <Batch id="menu-pan" half={half} onHalf={menu.onHalf} />}
              <div className={s.actions}>
                <button type="button" onClick={saveMenu} disabled={!meal}>{stored ? 'Update saved menu' : 'Save menu'}</button>
                {stored && <button type="button" onClick={forgetMenu}>Forget saved menu</button>}
              </div>
              <p className={s.small} role="status">{status || 'Saved menus and recipes stay in this browser. Checks clear on reload.'}</p>
              {saved.length > 0 && <div className={s.relations}><span>Saved here</span>{saved.map(id => <a key={id} href={'#'+id}>{dish(id).title}</a>)}</div>}
            </div>
          </div>
          <div>
            {list(main, 'On the table')}
            {list(sides, 'Sauces, sides & technique')}
            <div className={s.menuResult}>
              <p aria-live="polite">{meal ? included.length + ' of 11 included · ' + items.length + ' shopping and kitchen checks' : 'Add a dish to start your plan.'}</p>
              {meal && <div className={s.actions}><a href="#shopping">Shopping list</a><a href="#timing">Prep timeline</a><Print>Print my menu</Print></div>}
            </div>
          </div>
          <aside className={s.note}>
            <h3>Give the cook a chair.</h3>
            <p>At the Cabana Supper, tending each piece of chicken over charcoal took a lot of attention. Let the oven handle the potatoes. Make the sauce first, put the lemon and grater by the oven, then pull up a chair while the wedges roast.</p>
          </aside>
        </section>
        <section className={s.section} id="shopping" aria-labelledby="shopping-heading" tabIndex={-1}>
          <p className={s.eyebrow}>The Cabana Supper &nbsp; / &nbsp; Before you cook</p>
          <h2 id="shopping-heading">Shopping list</h2>
          {!meal ? <a href="#menu">Choose a dish to see what you need.</a> : <>
            <p className={s.small}>One batch of each selection. Shared preparations appear once.{included.includes('wedges') && (half ? ' Includes the untested one-pan half batch.' : ' Includes two pans of wedges.')}</p>
            <div className={s.actions}><Print sheet="shopping">Print shopping list</Print><a href="#menu">Edit menu</a></div>
            <div className={s.shopping}>
              {groups.map(group => <div key={group} className={s.aisle}>
                <h3>{group}</h3>
                <ul className={s.list}>{items.filter(item => item.group === group).map(item => (
                  <li key={item.name + item.detail}><label><input type="checkbox" /><span><b>{item.name}</b><small>{item.detail}</small></span></label></li>
                ))}</ul>
              </div>)}
            </div>
          </>}
        </section>
        <section className={s.section} id="timing" aria-labelledby="timing-heading" tabIndex={-1}>
          <p className={s.eyebrow}>The Cabana Supper &nbsp; / &nbsp; A host’s plan</p>
          <h2 id="timing-heading">Prep timeline</h2>
          {!meal ? <a href="#menu">Choose a dish to see your timeline.</a> : <>
            <p className={s.sub}>A suggested order for one kitchen. Adjust it to your oven, your guests and the size of the meal.</p>
            <div className={s.actions}><Print sheet="timing">Print timeline</Print><a href="#menu">Edit menu</a></div>
            {phases.map((phase, i) => <div key={phase.title} className={s.phase}>
              <h3><i>{number(i+1)}</i> {phase.title}</h3>
              <ul>{phase.steps.map(step => <li key={step}>{step}</li>)}</ul>
            </div>)}
            <p className={s.source}>Keep chilled foods at 40°F or below. Refrigerate perishables within two hours, or one hour above 90°F. See <a href="https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety">FoodSafety.gov</a>.</p>
          </>}
        </section>
        {recipes.map((r, i) => <Card key={r.id} entry={r} n={i + 1} menu={menu}
          saved={saved.includes(r.id)} onSave={() => bookmark(r.id)}
          warning={warning === r.id ? 'This browser cannot save the recipe. Choose Print to keep a PDF.' : ''} />)}
        <p className={s.end}>Adapted from The Cabana Supper, August 2026. Kitchen preview. The one-pan adaptation awaits a repeat cook. Changes to a shopping quantity clear that item’s check.</p>
      </div>
    </div>
  );
}
