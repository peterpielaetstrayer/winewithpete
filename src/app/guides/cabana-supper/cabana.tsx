'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, Printer } from 'lucide-react';
import styles from './cabana.module.css';

// Adapted from The Cabana Supper v4, pp. 2, 5 and 9. Only the potatoes scale.
// Preserve kitchen fractions explicitly, especially ¾ tsp → ⅜ tsp.
const potatoes = [
  ['3 lb', '1½ lb', 'Yukon Gold or yellow potatoes'],
  ['¼ cup', '2 tbsp', 'extra-virgin olive oil'],
  ['2 tsp', '1 tsp', 'kosher salt, plus extra for the water and finish'],
  ['1 tsp', '½ tsp', 'smoked paprika'],
  ['1 tsp', '½ tsp', 'garlic powder'],
  ['¾ tsp', '⅜ tsp', 'freshly ground black pepper'],
  ['1 tsp', '½ tsp', 'dried oregano'],
  ['Zest of 1', 'Zest of ½', 'lemon'],
  ['Optional', 'Optional', 'chopped parsley'],
] as const;

const herbs = [
  ['2 packed cups', 'finely chopped Italian parsley'],
  ['1 packed cup', 'finely chopped cilantro'],
  ['5 cloves', 'garlic, finely minced'],
  ['½ large', 'shallot, very finely minced'],
  ['1 tsp', 'red pepper flakes'],
  ['1½ tsp', 'kosher salt'],
  ['½ tsp', 'freshly ground black pepper'],
  ['½ cup', 'red wine vinegar'],
  ['¾ cup', 'extra-virgin olive oil'],
] as const;

const menu = [
  ['Beef crostini', 'Tenderloin, arugula, roasted garlic aioli, pickled onion and chimichurri. Let everyone build their own.'],
  ['Coastal Fire chicken', 'Chipotle, guajillo and ancho chiles with lime, serrano, cilantro and honey.'],
  ['Lemon-garlic herb chicken', 'Oregano, thyme, parsley and fresh lemon. Try a spoonful of green goddess alongside.'],
  ['Crispy herb potato wedges', 'Smoked paprika, garlic, oregano and a shower of lemon zest.'],
  ['Summer romaine salad', 'Cucumber, tomatoes, herbs, pickled onion and a lemon-Dijon vinaigrette.'],
  ['Dark chocolate brownies', '63% dark chocolate, Dutch cocoa, espresso and vanilla.'],
] as const;

function Ingredients({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <div>
      <h3>Ingredients</h3>
      <ul className={styles.list}>
        {items.map(([amount, label]) => (
          <li key={label}>
            <label><input type="checkbox" /><span><b>{amount}</b> {label}</span></label>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PrintButton({ children, section }: { children: string; section?: 'wedges' | 'chimichurri' }) {
  function print() {
    const root = document.getElementById('cabana');
    if (!root) return;
    if (section) root.dataset.sheet = section;
    else delete root.dataset.sheet;
    window.addEventListener('afterprint', () => { delete root.dataset.sheet; }, { once: true });
    window.print();
  }
  return <button type="button" className={styles.print} onClick={print}><Printer size={16} aria-hidden />{children}</button>;
}

function RecipeFoot({ id }: { id: 'wedges' | 'chimichurri' }) {
  return (
    <div className={styles.bottom}>
      <a href="#menu"><ArrowUp size={16} aria-hidden /> Back to the menu</a>
      <PrintButton section={id}>{id === 'wedges' ? 'Print the wedges' : 'Print the sauce'}</PrintButton>
    </div>
  );
}

export default function Cabana() {
  const [half, setHalf] = useState(false);
  useEffect(() => {
    // If layout or hydration lost the original fragment, recover its position once.
    // Leave Back/Forward restoration and subsequent reader scrolling alone.
    const fragment = window.location.hash;
    if (!['#menu', '#wedges', '#chimichurri'].includes(fragment)) return;
    const [entry] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (entry?.type === 'back_forward') return;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash !== fragment) return;
      const section = document.getElementById(fragment.slice(1));
      const heading = section?.querySelector('h2')?.getBoundingClientRect();
      if (section && heading && (heading.top < 55 || heading.bottom > window.innerHeight)) {
        section.scrollIntoView({ block: 'start', behavior: 'instant' });
        section.focus({ preventScroll: true });
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  return (
    <div className={styles.guide} id="cabana">
      <div className={styles.trail}>
        <Link href="/explore#explore-collection"><ArrowLeft size={16} aria-hidden /> Explore</Link>
        <span>Kitchen preview</span>
        <PrintButton>Print all</PrintButton>
      </div>
      <div className={styles.cover}>
        <div className={styles.inside}>
          <div className={styles.sun} aria-hidden="true" />
          <p className={styles.eyebrow}>From the table &nbsp; / &nbsp; August 13, 2026</p>
          <h1>The Cabana <i>Supper</i></h1>
          <p className={styles.deck}>Charcoal, fresh herbs and three bowls of sauce. You could borrow the whole menu or just make the potatoes.</p>
        </div>
      </div>
      <nav aria-label="Cabana supper" className={styles.nav}>
        <a href="#menu">Menu</a><a href="#wedges">Wedges</a><a href="#chimichurri">Chimichurri</a>
      </nav>
      <div className={styles.paper}>
        <section id="menu" tabIndex={-1} className={styles.menu} aria-labelledby="menu-heading">
          <div className={styles.menuIntro}>
            <p className={styles.eyebrow}>The menu &nbsp; / &nbsp; 01</p>
            <h2 id="menu-heading">An evening to borrow from</h2>
            <p>“Nothing here needs to be precious. Build a crostini, skip the bread, drag a potato through a sauce, take both kinds of chicken, and pass everything around.” <i>— Pete</i></p>
            <div className={styles.invite}>
              <a href="#wedges">Make the wedges <ArrowDown size={16} aria-hidden /></a>
              <a href="#chimichurri">Make the chimichurri <ArrowDown size={16} aria-hidden /></a>
            </div>
            <p className={styles.small}>This preview includes recipes for the wedges and chimichurri. The other dishes are here for inspiration.</p>
          </div>
          <ol className={styles.courses}>
            {menu.map(([dish, description], i) => (
              <li key={dish}>
                <span aria-hidden="true">0{i + 1}</span>
                <div><h3>{i === 3 ? <a href="#wedges">{dish}</a> : dish}</h3><p>{description}</p></div>
              </li>
            ))}
          </ol>
          <aside className={styles.note}>
            <h3>Give the cook a chair.</h3>
            <p>At the Cabana Supper, tending each piece of chicken over charcoal took a lot of attention. Let the oven handle the potatoes. Make the sauce first, put the lemon and grater by the oven, then pull up a chair while the wedges roast.</p>
          </aside>
        </section>

        <section id="wedges" tabIndex={-1} className={styles.recipe} aria-labelledby="wedges-heading">
          <p className={styles.eyebrow}>The Cabana Supper &nbsp; / &nbsp; 02 &nbsp; · &nbsp; Kitchen preview</p>
          <h2 id="wedges-heading">Crispy herb potato wedges</h2>
          <p className={styles.sub}>Leave space between the wedges. Those rough, floury edges need room to crisp up.</p>
          <p className={styles.pair}>Making both? <a href="#chimichurri">Start with the chimichurri</a>.</p>
          <div className={styles.pans} role="group" aria-label="Choose the potato batch" aria-describedby="batch-note">
            <button type="button" aria-pressed={!half} onClick={() => setHalf(false)}>Two pans · Original</button>
            <button type="button" aria-pressed={half} onClick={() => setHalf(true)}>One pan · Half</button>
          </div>
          <p className={styles.reset} id="batch-note">Switching batches clears the potato checks. The sauce stays the same.</p>
          <div aria-live="polite">
            <div className={styles.facts}>
              <span>{half ? '3–4 side portions (estimate)' : '6–8 side portions'}</span>
              <span>{half ? '1 sheet pan' : '2 sheet pans'}</span>
              <span>450°F</span><span>7–10 min parboil</span><span>35–45 min roast</span>
            </div>
            {half && <p className={styles.flag}>Untested half batch. Start checking for color and tenderness at 35 minutes. For ⅜ tsp of pepper, use ¼ tsp plus ⅛ tsp.</p>}
          </div>
          <div className={styles.columns}>
            <Ingredients key={half ? 'half' : 'whole'} items={potatoes.map(([full, smaller, label]) => [half ? smaller : full, label] as const)} />
            <div>
              <h3>Method</h3>
              <ol className={styles.method}>
                <li>Heat the oven to <b>450°F</b>. Cut the potatoes into sturdy, even wedges.</li>
                <li>Parboil in well-salted water for <b>7–10 minutes</b>, depending on size. Look for a soft exterior and a wedge that holds its shape.</li>
                <li>Drain the wedges, return them to the pot and let the steam escape. Gently shake the pot to rough up the edges.</li>
                <li>Toss with the oil, measured salt, paprika, garlic powder, pepper and oregano. {half ? 'Spread on one roomy sheet pan.' : 'Divide between two roomy sheet pans.'} Leave space between the wedges.</li>
                <li>Roast for <b>35–45 minutes</b>, turning if needed. Look for deep browning, crisp edges and a tender center.</li>
                <li>Finish with lemon zest. Add chopped parsley if you like, then taste for salt.</li>
              </ol>
            </div>
          </div>
          <aside className={styles.note}>
            <h3>Two bites</h3>
            <p>Try one with just the lemon and seasoning. Drag the next through <a href="#chimichurri">the chimichurri</a>. If someone’s standing in the kitchen with you, hand them one.</p>
          </aside>
          <RecipeFoot id="wedges" />
        </section>

        <section id="chimichurri" tabIndex={-1} className={styles.recipe} aria-labelledby="sauce-heading">
          <p className={styles.eyebrow}>The Cabana Supper &nbsp; / &nbsp; 03 &nbsp; · &nbsp; Kitchen preview</p>
          <h2 id="sauce-heading">Cabana chimichurri</h2>
          <p className={styles.sub}>Chop the herbs by hand. You should still see the little pieces of parsley and cilantro when you lift the spoon.</p>
          <p className={styles.pair}>Once the sauce is ready, <a href="#wedges">go to the wedges</a>.</p>
          <div className={styles.facts}><span>About 2 cups</span><span>Original batch</span><span>Knife, board and bowl</span></div>
          <div className={styles.columns}>
            <Ingredients items={herbs} />
            <div>
              <h3>Method</h3>
              <ol className={styles.method}>
                <li>Finely chop the parsley and cilantro. Mince the garlic and shallot.</li>
                <li>Stir in the pepper flakes, salt, black pepper and vinegar. Add the olive oil and mix well.</li>
                <li>Taste on a bite of food. Adjust the vinegar, salt or oil a little at a time.</li>
                <li>Refrigerate overnight if you can. Take the chill off just before serving and stir again as you pass the bowl.</li>
              </ol>
            </div>
          </div>
          <aside className={styles.note}>
            <h3>From the supper</h3>
            <p>“The chimichurri should taste almost too bright on its own. Put it on rich beef and that acidity suddenly makes perfect sense.” <i>— Pete</i></p>
          </aside>
          <p className={styles.small}>Approximate yield from the original guide. The sauce stays the same for either potato batch.</p>
          <RecipeFoot id="chimichurri" />
        </section>
        <p className={styles.end}>Adapted from The Cabana Supper, August 2026. The kitchen retest is still ahead. Ingredient checks stay on this page and clear on reload.</p>
      </div>
    </div>
  );
}
