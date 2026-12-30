import { animate, animateValue, flip, ripple, tilt } from 'kine';
import { toast, type KineDrawerElement, type KineModalElement } from 'kine/components';

interface Product {
  id: string;
  name: string;
  category: 'Audio' | 'Keyboards' | 'Lighting';
  price: number;
  emoji: string;
  gradient: string;
  desc: string;
}

const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Aether Studio Buds', category: 'Audio', price: 249, emoji: '🎧', gradient: 'linear-gradient(135deg,#4f46e5,#06b6d4)', desc: 'Spatial ANC monitors with ultra-low latency wireless audio.' },
  { id: 'p2', name: 'Kine 65% Mechanical', category: 'Keyboards', price: 189, emoji: '⌨️', gradient: 'linear-gradient(135deg,#7c3aed,#ec4899)', desc: 'Gasket-mounted CNC aluminum board with hot-swap tactile switches.' },
  { id: 'p3', name: 'Solis Desk Halo', category: 'Lighting', price: 119, emoji: '💡', gradient: 'linear-gradient(135deg,#0284c7,#10b981)', desc: 'Adaptive CRI-98 monitor bar with warm circadian dimming.' },
  { id: 'p4', name: 'Pulse DAC Amp', category: 'Audio', price: 329, emoji: '🎚️', gradient: 'linear-gradient(135deg,#2563eb,#8b5cf6)', desc: 'Balanced 32-bit desktop DAC with weighted rotary encoder.' },
  { id: 'p5', name: 'Drift Keycap Set', category: 'Keyboards', price: 79, emoji: '🧩', gradient: 'linear-gradient(135deg,#0891b2,#6366f1)', desc: 'Double-shot PBT twilight keycaps with crisp sub-legends.' },
  { id: 'p6', name: 'Aurora Ambient Strip', category: 'Lighting', price: 69, emoji: '✨', gradient: 'linear-gradient(135deg,#059669,#06b6d4)', desc: 'Addressable diffused LED bias lighting synced to your screen.' },
];

export function mountStorefront(container: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const cart = new Map<string, number>();
  let currentTotal = 0;

  container.innerHTML = `
    <div>
      <div class="card">
        <div class="between">
          <div class="row" id="store-cats">
            <button class="btn btn-sm btn-primary" data-cat="All">All Gear</button>
            <button class="btn btn-sm btn-ghost" data-cat="Audio">Audio</button>
            <button class="btn btn-sm btn-ghost" data-cat="Keyboards">Keyboards</button>
            <button class="btn btn-sm btn-ghost" data-cat="Lighting">Lighting</button>
          </div>
          <button id="open-cart-btn" class="btn btn-sm btn-cyan" type="button">
            Shopping Bag (<span id="cart-count">0</span>)
          </button>
        </div>
      </div>

      <div class="product-grid" id="store-grid"></div>
    </div>

    <kine-modal id="quickview-modal">
      <strong slot="header" id="qv-title" style="font-size:18px">Product</strong>
      <p class="muted" id="qv-desc"></p>
      <div slot="footer" class="between" style="margin-top:16px">
        <strong id="qv-price" style="font-size:20px">$0</strong>
        <button id="qv-add" class="btn btn-sm btn-primary" type="button">Add to Bag</button>
      </div>
    </kine-modal>

    <kine-drawer id="cart-drawer" side="right">
      <strong slot="header" style="font-size:18px">Your Bag</strong>
      <div id="cart-items" style="margin-bottom:18px"></div>
      <div class="between" style="padding:12px 0; border-top:1px solid var(--border)">
        <span class="muted">Subtotal</span>
        <strong id="cart-subtotal" style="font-size:20px">$0</strong>
      </div>
      <button id="checkout-btn" class="btn btn-primary" style="width:100%;margin-top:10px" type="button">Checkout Now</button>
    </kine-drawer>
  `;

  const grid = container.querySelector('#store-grid') as HTMLElement;
  const cartDrawer = container.querySelector('#cart-drawer') as KineDrawerElement;
  const qvModal = container.querySelector('#quickview-modal') as KineModalElement;
  const cartCountEl = container.querySelector('#cart-count') as HTMLElement;
  const cartItemsEl = container.querySelector('#cart-items') as HTMLElement;
  const cartSubtotalEl = container.querySelector('#cart-subtotal') as HTMLElement;

  let qvProduct: Product | null = null;

  const updateCartUI = () => {
    let qty = 0;
    let total = 0;
    cart.forEach((n, id) => {
      const p = PRODUCTS.find((item) => item.id === id);
      if (p) {
        qty += n;
        total += p.price * n;
      }
    });
    cartCountEl.textContent = String(qty);

    animateValue(currentTotal, total, {
      duration: 320,
      easing: 'easeOutCubic',
      onUpdate: (v) => {
        cartSubtotalEl.textContent = `$${Math.round(v)}`;
      },
    });
    currentTotal = total;

    if (qty === 0) {
      cartItemsEl.innerHTML = `<p class="muted">Your bag is empty. Add gear from the grid!</p>`;
      return;
    }

    cartItemsEl.innerHTML = Array.from(cart.entries())
      .map(([id, n]) => {
        const p = PRODUCTS.find((item) => item.id === id)!;
        return `
          <div class="cart-row">
            <div>
              <strong>${p.emoji} ${p.name}</strong>
              <div class="muted">$${p.price} &times; ${n}</div>
            </div>
            <div class="row">
              <button class="btn btn-sm btn-ghost cart-dec" data-id="${id}">-</button>
              <button class="btn btn-sm btn-ghost cart-inc" data-id="${id}">+</button>
            </div>
          </div>`;
      })
      .join('');

    cartItemsEl.querySelectorAll<HTMLButtonElement>('.cart-inc').forEach((b) =>
      b.addEventListener('click', () => addToCart(b.dataset.id!))
    );
    cartItemsEl.querySelectorAll<HTMLButtonElement>('.cart-dec').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.dataset.id!;
        const n = (cart.get(id) ?? 1) - 1;
        if (n <= 0) cart.delete(id);
        else cart.set(id, n);
        updateCartUI();
      })
    );
  };

  const addToCart = (id: string) => {
    const p = PRODUCTS.find((item) => item.id === id);
    if (!p) return;
    cart.set(id, (cart.get(id) ?? 0) + 1);
    updateCartUI();
    animate(container.querySelector('#open-cart-btn'), { scale: [1, 1.12, 1] }, { duration: 280 });
    toast.success(`Added ${p.name}`, `$${p.price} added to your bag.`);
  };

  // Render product cards once so FLIP filters work smoothly
  PRODUCTS.forEach((p) => {
    const card = document.createElement('article');
    card.className = 'product-card';
    card.dataset.category = p.category;
    card.dataset.kineId = p.id;
    card.innerHTML = `
      <div class="product-thumb" style="background:${p.gradient}">${p.emoji}</div>
      <div class="between">
        <span class="pill">${p.category}</span>
        <strong>$${p.price}</strong>
      </div>
      <strong style="font-size:15px">${p.name}</strong>
      <div class="row" style="margin-top:auto">
        <button class="btn btn-sm btn-primary add-btn" type="button" style="flex:1">Add to Bag</button>
        <button class="btn btn-sm btn-ghost qv-btn" type="button">Quick View</button>
      </div>
    `;
    cleanups.push(tilt(card, { maxTilt: 8, scale: 1.015 }));
    const addBtn = card.querySelector('.add-btn') as HTMLButtonElement;
    cleanups.push(ripple(addBtn));
    addBtn.addEventListener('click', () => addToCart(p.id));
    card.querySelector('.qv-btn')!.addEventListener('click', () => {
      qvProduct = p;
      container.querySelector('#qv-title')!.textContent = `${p.emoji} ${p.name}`;
      container.querySelector('#qv-desc')!.textContent = p.desc;
      container.querySelector('#qv-price')!.textContent = `$${p.price}`;
      qvModal.open();
    });
    grid.appendChild(card);
  });

  container.querySelector('#qv-add')?.addEventListener('click', () => {
    if (qvProduct) {
      addToCart(qvProduct.id);
      qvModal.close();
    }
  });

  container.querySelectorAll<HTMLButtonElement>('#store-cats button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.cat ?? 'All';
      container.querySelectorAll('#store-cats button').forEach((b) => {
        b.classList.toggle('btn-primary', b === btn);
        b.classList.toggle('btn-ghost', b !== btn);
      });
      flip('.product-card', () => {
        grid.querySelectorAll<HTMLElement>('.product-card').forEach((card) => {
          card.style.display = cat === 'All' || card.dataset.category === cat ? '' : 'none';
        });
      });
    });
  });

  container.querySelector('#open-cart-btn')?.addEventListener('click', () => cartDrawer.open());
  container.querySelector('#checkout-btn')?.addEventListener('click', () => {
    if (cart.size === 0) {
      toast.warning('Bag is empty', 'Add at least one item before checking out.');
      return;
    }
    cartDrawer.close();
    toast
      .promise(new Promise<void>((res) => setTimeout(res, 1100)), {
        loading: 'Processing order...',
        success: 'Order confirmed! Receipt emailed.',
        error: 'Payment failed',
      })
      .then(() => {
        cart.clear();
        updateCartUI();
      });
  });

  updateCartUI();

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
