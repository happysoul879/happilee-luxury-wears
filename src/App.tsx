import { useEffect, useMemo, useRef, useState } from 'react';
import { api, auth } from './lib/app-api';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Edit3,
  Eye,
  Instagram,
  Menu,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  X,
  MessageCircle,
  Music2,
  Ghost,
  Heart,
} from 'lucide-react';

type Post = {
  id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  image: string;
  imagePath?: string;
  published: boolean;
  sizes?: string[];
  stock?: number;
};

const PRODUCT_CATEGORIES = [
  'T-Shirts',
  'Hoodies',
  'Cargo Pants',
  'Jackets',
  'Denim',
  'Shorts',
  'Sweatshirts',
  'Tracksuits',
  'Accessories',
  'New Arrivals',
];

const fallbackPosts: Post[] = [
  {
    id: '1',
    title: 'Happilee Essential Tee',
    description: 'Heavyweight cotton. Clean fit. Everyday luxury.',
    category: 'T-Shirts',
    price: 28500,
    image:
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    published: true,
  },
  {
    id: '2',
    title: 'Signature Oversized Hoodie',
    description: 'Premium fleece with the Happilee signature mark.',
    category: 'Hoodies',
    price: 52000,
    image:
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80',
    published: true,
  },
  {
    id: '3',
    title: 'Street Form Cargo',
    description: 'Relaxed utility silhouette made for city nights.',
    category: 'Bottoms',
    price: 46000,
    image:
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',
    published: true,
  },
  {
    id: '4',
    title: 'After Dark Jacket',
    description: 'Structured outerwear for a sharper street statement.',
    category: 'Outerwear',
    price: 69000,
    image:
      'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=900&q=80',
    published: true,
  },
];

function isAdminRecoveryUrl() {
  const query = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  return query.get('admin-recovery') === '1' || hash.get('type') === 'recovery';
}

function isAdminUrl() {
  return window.location.hash === '#admin' || isAdminRecoveryUrl();
}

function App() {
  const [isAdmin, setIsAdmin] = useState(isAdminUrl);
  useEffect(() => {
    const onLocationChange = () => setIsAdmin(isAdminUrl());
    window.addEventListener('hashchange', onLocationChange);
    window.addEventListener('popstate', onLocationChange);
    return () => {
      window.removeEventListener('hashchange', onLocationChange);
      window.removeEventListener('popstate', onLocationChange);
    };
  }, []);
  return isAdmin ? <Admin /> : <Storefront />;
}

type CartItem = { postId: string; title: string; price: number; image: string; quantity: number; size?: string };
type Customer = { id: string; name: string; email: string; phone: string; address: string; lastOrderAt: string };
type Order = { id: string; customerName: string; email: string; phone: string; address: string; items: CartItem[]; total: number; status: 'Pending' | 'Confirmed' | 'Shipped' | 'Completed'; paymentMethod?: 'bank_transfer'; paymentReference?: string; paymentStatus?: 'Awaiting payment' | 'Payment reported' | 'Payment confirmed'; createdAt: string };

function Storefront() {
  const [posts, setPosts] = useState<Post[]>(fallbackPosts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkout, setCheckout] = useState({ name: '', email: '', phone: '', address: '', paymentMethod: 'bank_transfer', paymentReference: '' });
  const [orderSubmitting, setOrderSubmitting] = useState(false);
  const [menu, setMenu] = useState(false);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Post | null>(null);
  const [selectedSize, setSelectedSize] = useState('');
  const [savedProducts, setSavedProducts] = useState<string[]>([]);
  const [showSavedOnly, setShowSavedOnly] = useState(false);
  const [notice, setNotice] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [settings, setSettings] = useState({ brandName: 'Happilee Luxury Wears', tagline: 'Wear your energy.', contactEmail: '', brandFont: 'editorial', instagram: '@happileeluxurywears', whatsapp: '2348101315719', tiktok: 'happysoul879', snapchat: 'happilee06', x: '', logoUrl: '', paymentBankName: '', paymentAccountName: '', paymentAccountNumber: '' });
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  useEffect(() => {
    api.get('/api/settings').then(r => {
      if (r.data?.settings) setSettings(current => ({ ...current, ...r.data.settings }));
    }).catch(() => undefined);
    api
      .get('/api/posts')
      .then(r => {
        if (Array.isArray(r.data?.posts)) setPosts(r.data.posts);
      })
      .catch(() => undefined);
  }, []);
  useEffect(() => {
    let previousRestoration: ScrollRestoration | null = null;
    let storageAvailable = false;
    try {
      previousRestoration = window.history.scrollRestoration;
      window.history.scrollRestoration = 'manual';
      storageAvailable = true;
    } catch {
      storageAvailable = false;
    }
    let savedPosition = 0;
    if (storageAvailable) {
      try {
        const raw = Number(sessionStorage.getItem('happilee-scroll-y') ?? '0');
        savedPosition = Number.isFinite(raw) ? raw : 0;
      } catch {
        savedPosition = 0;
      }
    }
    const restore = () => window.scrollTo(0, savedPosition);
    requestAnimationFrame(() => requestAnimationFrame(restore));
    const savePosition = () => {
      if (!storageAvailable) return;
      try {
        sessionStorage.setItem('happilee-scroll-y', String(window.scrollY));
      } catch {
        // Ignore Safari/private-mode storage restrictions.
      }
    };
    window.addEventListener('scroll', savePosition, { passive: true });
    window.addEventListener('beforeunload', savePosition);
    return () => {
      window.removeEventListener('scroll', savePosition);
      window.removeEventListener('beforeunload', savePosition);
      if (previousRestoration !== null) {
        try {
          window.history.scrollRestoration = previousRestoration;
        } catch {
          // Ignore browser history API restrictions.
        }
      }
    };
  }, []);
  const categories = [
    'All',
    ...Array.from(new Set(posts.map(p => p.category))),
  ];
  const filtered = useMemo(
    () =>
      posts.filter(
        p =>
          p.published &&
          (category === 'All' || p.category === category) &&
          (!showSavedOnly || savedProducts.includes(p.id)) &&
          `${p.title} ${p.description}`
            .toLowerCase()
            .includes(search.toLowerCase())
      ),
    [posts, category, search, showSavedOnly, savedProducts]
  );
  const addBag = (post: Post, size?: string) => {
    const sizes = post.sizes ?? [];
    if (Number(post.stock ?? 10) <= 0) { setNotice('This product is currently out of stock.'); return; }
    if (sizes.length && !size) { setNotice('Please choose a size first.'); return; }
    setCart(current => {
      const existing = current.find(item => item.postId === post.id && item.size === size);
      const currentQuantity = existing?.quantity ?? 0;
      const maxStock = Number(post.stock ?? 10);
      if (currentQuantity >= maxStock) { setNotice(`Only ${maxStock} available.`); return current; }
      return existing ? current.map(item => item.postId === post.id && item.size === size ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { postId: post.id, title: post.title, price: post.price, image: post.image, quantity: 1, size }];
    });
      setNotice(`${post.title}${size ? ` · Size ${size}` : ''} added to your bag.`);
    setTimeout(() => setNotice(''), 2200);
  };
  const updateQuantity = (postId: string, quantity: number) => setCart(current => quantity <= 0 ? current.filter(item => item.postId !== postId) : current.map(item => item.postId === postId ? { ...item, quantity } : item));
  const toggleSaved = (postId: string) => setSavedProducts(current => current.includes(postId) ? current.filter(id => id !== postId) : [...current, postId]);
  const subscribe = async () => {
    const email = newsletterEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setNotice('Please enter a valid email address.'); return; }
    setNewsletterSubmitting(true);
    try {
      const response = await api.post('/api/newsletter', { email });
      setNewsletterEmail('');
      setNotice(response.data?.alreadySubscribed ? 'You are already on the list.' : 'You are on the list. Watch for the next drop.');
      setTimeout(() => setNotice(''), 3500);
    } catch { setNotice('We could not add you right now. Please try again.'); }
    finally { setNewsletterSubmitting(false); }
  };
  const openWhatsAppCheckout = () => {
    if (!checkout.name.trim() || !checkout.email.trim() || !checkout.phone.trim() || !checkout.address.trim() || cart.length === 0) {
      setNotice('Please complete all checkout details.');
      return;
    }
    const rawWhatsApp = settings.whatsapp.trim();
    const whatsappUrl = rawWhatsApp.startsWith('http')
      ? rawWhatsApp
      : `https://wa.me/${rawWhatsApp.replace(/[^0-9]/g, '')}`;
    const itemsText = cart.map(item => `• ${item.title}${item.size ? ` (Size ${item.size})` : ''} × ${item.quantity} — ₦${(item.price * item.quantity).toLocaleString()}`).join('\n');
    const message = [
      'Hello Happilee Luxury Wears! 👋',
      '',
      'I would like to place an order through WhatsApp.',
      '',
      `Name: ${checkout.name.trim()}`,
      `Email: ${checkout.email.trim()}`,
      `Phone: ${checkout.phone.trim()}`,
      `Delivery address: ${checkout.address.trim()}`,
      '',
      'Order:',
      itemsText,
      '',
      `Total: ₦${cartTotal.toLocaleString()}`,
      '',
      'Please confirm the order and payment details with me before I make any transfer.'
    ].join('\n');
    if (!rawWhatsApp.replace(/[^0-9]/g, '') && !rawWhatsApp.startsWith('http')) {
      setNotice('WhatsApp contact is not configured yet.');
      return;
    }
    window.open(`${whatsappUrl}${whatsappUrl.includes('?') ? '&' : '?'}text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };
  const submitOrder = async () => {
    if (!checkout.name.trim() || !checkout.email.trim() || !checkout.phone.trim() || !checkout.address.trim() || cart.length === 0) { setNotice('Please complete all checkout details.'); return; }
    setOrderSubmitting(true);
    try {
      const response = await api.post('/api/orders', { customerName: checkout.name, email: checkout.email, phone: checkout.phone, address: checkout.address, paymentMethod: checkout.paymentMethod, paymentReference: checkout.paymentReference, items: cart });
      setCart([]); setCheckoutOpen(false); setCartOpen(false); setCheckout({ name: '', email: '', phone: '', address: '', paymentMethod: 'bank_transfer', paymentReference: '' });
      setNotice(`Order ${String(response.data?.orderId ?? '').slice(0, 8)} received successfully.`); setTimeout(() => setNotice(''), 4000);
    } catch { setNotice('We could not place your order. Please try again.'); }
    finally { setOrderSubmitting(false); }
  };
  return (
    <div className="site">
      <header className="nav">
        <a className="logo" href="#">
          {settings.logoUrl ? <img className="brand-logo-image" src={settings.logoUrl} alt={settings.brandName} /> : <span className={`text-wordmark wordmark-${settings.brandFont}`}>{settings.brandName.split(' ')[0] || 'Happilee'}</span>}
        </a>
        <nav className={menu ? 'nav-links open' : 'nav-links'}>
          <a href="#new">New drops</a>
          <a href="#shop">Shop</a>
          <a href="#story">Our story</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="nav-tools">
          <button aria-label="Search" onClick={() => setSearchOpen(current => !current)}>
            <Search size={19} />
          </button>
          <button aria-label="Shopping bag" onClick={() => setCartOpen(true)}>
            <ShoppingBag size={19} />
            <b>{cartCount}</b>
          </button>
          <button
            className="menu-btn"
            onClick={() => setMenu(!menu)}
            aria-label="Menu"
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      {searchOpen && (
        <div className="search-drawer">
          <div className="search-inner">
            <Search size={18} />
            <input autoFocus value={search} onChange={e => setSearch(e.target.value)} placeholder="Search the collection..." aria-label="Search the collection" />
            <button type="button" onClick={() => { setSearch(''); setSearchOpen(false); }} aria-label="Close search"><X size={18} /></button>
          </div>
          {search.trim() && <p>{filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'} found</p>}
        </div>
      )}
      {notice && (
        <div className="toast">
          <Check size={16} />
          {notice}
        </div>
      )}
      {cartOpen && <div className="cart-backdrop" onClick={() => setCartOpen(false)}><aside className="cart-panel" onClick={e => e.stopPropagation()}><div className="modal-title"><h2>Your bag ({cartCount})</h2><button onClick={() => setCartOpen(false)}><X size={18} /></button></div>{cart.length === 0 ? <div className="cart-empty"><ShoppingBag size={28} /><h3>Your bag is empty</h3><p>Add a product to start your order.</p></div> : <><div className="cart-items">{cart.map(item => <div className="cart-item" key={item.postId}><div className="cart-thumb">{item.image ? <img src={item.image} alt="" /> : 'H'}</div><div className="cart-item-copy"><strong>{item.title}</strong>{item.size && <small>Size: {item.size}</small>}<span>₦{item.price.toLocaleString()}</span><div className="qty"><button onClick={() => updateQuantity(item.postId, item.quantity - 1)}>−</button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.postId, item.quantity + 1)}>+</button></div></div></div>)}</div><div className="cart-total"><span>Total</span><strong>₦{cartTotal.toLocaleString()}</strong></div><button className="save-btn" onClick={() => setCheckoutOpen(true)}>Checkout</button></>}</aside></div>}
      {checkoutOpen && <div className="cart-backdrop" onClick={() => setCheckoutOpen(false)}><div className="checkout-panel" onClick={e => e.stopPropagation()}><div className="modal-title"><h2>Checkout</h2><button onClick={() => setCheckoutOpen(false)}><X size={18} /></button></div><p>Enter your delivery details, then choose how you want to complete the order.</p><label>Full name<input value={checkout.name} onChange={e => setCheckout({ ...checkout, name: e.target.value })} /></label><label>Email<input type="email" value={checkout.email} onChange={e => setCheckout({ ...checkout, email: e.target.value })} /></label><label>Phone<input value={checkout.phone} onChange={e => setCheckout({ ...checkout, phone: e.target.value })} /></label><label>Delivery address<textarea rows={3} value={checkout.address} onChange={e => setCheckout({ ...checkout, address: e.target.value })} /></label><label>Checkout method<select value={checkout.paymentMethod} onChange={e => setCheckout({ ...checkout, paymentMethod: e.target.value })}><option value="bank_transfer">Bank transfer</option><option value="whatsapp">WhatsApp</option></select></label>{checkout.paymentMethod === 'whatsapp' ? <div className="whatsapp-checkout-box"><strong>Order through WhatsApp</strong><p>Prefer to speak with us first? We'll open WhatsApp with your order details already written out. You can confirm the order and payment details with us before sending any money.</p><button type="button" className="whatsapp-checkout-btn" onClick={openWhatsAppCheckout}><MessageCircle size={17} /> Continue on WhatsApp</button></div> : settings.paymentBankName && settings.paymentAccountName && settings.paymentAccountNumber ? <div className="bank-payment-box"><strong>Pay by bank transfer</strong><p>Transfer the order total to the account below. Your order will stay pending until the payment is confirmed.</p><div><span>Bank</span><b>{settings.paymentBankName}</b></div><div><span>Account name</span><b>{settings.paymentAccountName}</b></div><div><span>Account number</span><b>{settings.paymentAccountNumber}</b></div><label>Transfer reference (optional)<input value={checkout.paymentReference} onChange={e => setCheckout({ ...checkout, paymentReference: e.target.value.slice(0, 100) })} placeholder="e.g. transfer reference" /></label><small className="payment-note">After transferring, enter your reference if your bank provides one. We'll verify the payment before confirming your order.</small></div> : <div className="bank-payment-box"><strong>Bank transfer setup</strong><p>The store owner has not added payment account details yet.</p><label>Transfer reference (optional)<input value={checkout.paymentReference} onChange={e => setCheckout({ ...checkout, paymentReference: e.target.value.slice(0, 100) })} placeholder="e.g. transfer reference" /></label></div>}<div className="cart-total"><span>Order total</span><strong>₦{cartTotal.toLocaleString()}</strong></div>{checkout.paymentMethod === 'whatsapp' ? null : <button className="save-btn" disabled={orderSubmitting} onClick={() => void submitOrder()}>{orderSubmitting ? 'Placing order…' : 'Place bank-transfer order'}</button>}</div></div>}
      {selectedProduct && <div className="product-detail-backdrop" onClick={() => setSelectedProduct(null)}><div className="product-detail" onClick={e => e.stopPropagation()}><button className="product-detail-close" onClick={() => setSelectedProduct(null)} aria-label="Close product details"><X size={18} /></button><div className="product-detail-image">{selectedProduct.image ? <img src={selectedProduct.image} alt={selectedProduct.title} /> : <div className="image-placeholder">HAPPIL<span>EE</span></div>}</div><div className="product-detail-copy"><p className="kicker">{selectedProduct.category}</p><h2>{selectedProduct.title}</h2><strong>₦{selectedProduct.price.toLocaleString()}</strong><p>{selectedProduct.description}</p><p className={Number(selectedProduct.stock ?? 10) <= 0 ? 'stock-badge out' : 'stock-badge'}>{Number(selectedProduct.stock ?? 10) <= 0 ? 'Out of stock' : `${Number(selectedProduct.stock ?? 10)} available`}</p>{(selectedProduct.sizes ?? []).length > 0 && <div className="size-picker"><span>Size</span><div>{selectedProduct.sizes!.map(size => <button type="button" key={size} className={selectedSize === size ? 'selected' : ''} onClick={() => setSelectedSize(size)}>{size}</button>)}</div></div>}<button className="save-btn" disabled={Number(selectedProduct.stock ?? 10) <= 0} onClick={() => { const sizeRequired = (selectedProduct.sizes ?? []).length > 0; addBag(selectedProduct, selectedSize || undefined); if (Number(selectedProduct.stock ?? 10) > 0 && (!sizeRequired || selectedSize)) { setSelectedProduct(null); setSelectedSize(''); } }}>Add to bag</button></div></div></div>}
      <main>
        <section className="hero" id="new">
          <div className="hero-copy">
            <p className="kicker">
              HAPPIL<span>EE</span> / 01
            </p>
            <h1>
              WEAR YOUR
              <br />
              <em>ENERGY.</em>
            </h1>
            <p className="hero-text">
              Modern streetwear built for people who move different. Premium
              essentials, confident silhouettes and a little attitude.
            </p>
            <a className="hero-btn" href="#shop">
              Shop the drop <ArrowRight size={17} />
            </a>
          </div>
          <div className="hero-art">
            <div className="hero-word">
              HAPPIL
              <br />
              EE
            </div>
            <div className="hero-card">
              <span>NEW SEASON</span>
              <strong>01 / 26</strong>
            </div>
          </div>
        </section>
        <section className="ticker">
          <span>BUILT FOR THE BOLD</span>
          <span>PREMIUM STREETWEAR</span>
          <span>LAGOS → WORLDWIDE</span>
          <span>BUILT FOR THE BOLD</span>
        </section>
        <section className="campaign-intro" aria-label="Happilee campaign">
          <div className="campaign-photo">
            <span className="campaign-stamp">H / 01</span>
            <span className="campaign-photo-caption">CITY UNIFORM · 2026</span>
          </div>
          <div className="campaign-copy">
            <p className="kicker">NOT MADE TO BLEND IN</p>
            <h2>Move in your<br /><em>own direction.</em></h2>
            <p>Everyday pieces. Unmistakable presence. Discover considered streetwear made for your pace, your city and your own kind of energy.</p>
            <a href="#shop">Explore the collection <ArrowRight size={16} /></a>
            <span className="campaign-index">HAPPIL<span>EE</span> — INDEPENDENT STREET CULTURE</span>
          </div>
        </section>
        <section className="shop-section" id="shop">
          <div className="section-head">
            <div>
              <p className="kicker">THE COLLECTION</p>
              <h2>Latest drops</h2>
            </div>
            <div className="shop-controls">
              <button type="button" className={showSavedOnly ? 'saved-toggle active' : 'saved-toggle'} onClick={() => setShowSavedOnly(value => !value)}><Heart size={14} fill={showSavedOnly ? 'currentColor' : 'none'} /> Saved ({savedProducts.length})</button>
              <div className="categories">
                {categories.map(c => (
                  <button
                    key={c}
                    className={category === c ? 'selected' : ''}
                    onClick={() => setCategory(c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="product-grid">
            {filtered.map((post, i) => (
              <article className={`product ${Number(post.stock ?? 10) <= 0 ? 'product-sold-out' : ''}`} key={post.id} onClick={() => { setSelectedProduct(post); setSelectedSize(''); }}>
                <div className="product-image">
                  {post.image ? (
                    <img src={post.image} alt={post.title} />
                  ) : (
                    <div className="image-placeholder">
                      HAPPIL<span>EE</span>
                    </div>
                  )}
                  <span className="product-index">0{i + 1}</span>
                  <button type="button" className={savedProducts.includes(post.id) ? 'wishlist-btn active' : 'wishlist-btn'} aria-label={savedProducts.includes(post.id) ? `Remove ${post.title} from saved items` : `Save ${post.title}`} aria-pressed={savedProducts.includes(post.id)} onClick={e => { e.stopPropagation(); toggleSaved(post.id); }}><Heart size={17} fill={savedProducts.includes(post.id) ? 'currentColor' : 'none'} /></button>
                  <span className={Number(post.stock ?? 10) <= 0 ? 'stock-pill out' : 'stock-pill'}>{Number(post.stock ?? 10) <= 0 ? 'Sold out' : 'In stock'}</span>
                  <button
                    className="bag-btn"
                    onClick={e => { e.stopPropagation(); addBag(post); }}
                    aria-label={`Add ${post.title} to bag`}
                  >
                    <ShoppingBag size={17} />
                  </button>
                </div>
                <div className="product-info">
                  <div>
                    <h3>{post.title}</h3>
                    <p>{post.description}</p>
                  </div>
                  <strong>₦{post.price.toLocaleString()}</strong>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && <div className="empty-products"><p>{showSavedOnly ? 'No saved pieces yet.' : 'No pieces match your search.'}</p><button type="button" onClick={() => { setShowSavedOnly(false); setCategory('All'); setSearch(''); }}>View all pieces</button></div>}
        </section>
        <section className="lookbook" id="lookbook">
          <div className="lookbook-heading"><div><p className="kicker">THE HAPPilee EDIT</p><h2>Styled in the<br /><em>real world.</em></h2></div><p>More than a fit. A point of view. Explore the mood behind the pieces and find your own way to wear them.</p></div>
          <div className="lookbook-grid">
            <a className="lookbook-tile lookbook-tile-tall" href="#shop"><img src="https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1100&q=85" alt="Streetwear editorial look" loading="lazy" /><span>01 / THE EVERYDAY</span></a>
            <a className="lookbook-tile" href="#shop"><img src="https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=1000&q=85" alt="Urban fashion styling" loading="lazy" /><span>02 / CITY UNIFORM</span></a>
            <a className="lookbook-tile" href="#shop"><img src="https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1000&q=85" alt="Premium streetwear outerwear" loading="lazy" /><span>03 / AFTER HOURS</span></a>
          </div>
          <a className="lookbook-link" href="#shop">Find your uniform <ArrowRight size={16} /></a>
        </section>
        <section className="manifesto" id="story">          <div className="manifesto-number">02</div>
          <div>
            <p className="kicker">
              THE HAPPIL<span>EE</span> MINDSET
            </p>
            <h2>
              Luxury isn't
              <br />
              <em>loud.</em> It's felt.
            </h2>
            <p>
              We make pieces that sit between everyday comfort and elevated
              style. No unnecessary noise. Just strong design, quality materials
              and the freedom to make it yours.
            </p>
            <a href="#contact">
              Discover our story <ArrowRight size={16} />
            </a>
          </div>
        </section>
        <section className="newsletter" id="contact">
          <p className="kicker">STAY IN THE LOOP</p>
          <h2>Get the next drop first.</h2>
          <div className="email-box">
            <input type="email" value={newsletterEmail} onChange={e => setNewsletterEmail(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') void subscribe(); }} placeholder="Your email address" aria-label="Your email address" autoComplete="email" />
            <button type="button" disabled={newsletterSubmitting} onClick={() => void subscribe()}>
              {newsletterSubmitting ? 'Joining…' : 'Join'} <ArrowRight size={16} />
            </button>
          </div>
          <div className="social">
            {settings.instagram && <a href={settings.instagram.startsWith('http') ? settings.instagram : `https://instagram.com/${settings.instagram.replace(/^@/, '')}`} target="_blank" rel="noreferrer"><Instagram size={16} /> Instagram</a>}
            {settings.whatsapp && <a href={settings.whatsapp.startsWith('http') ? settings.whatsapp : `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> WhatsApp</a>}
            {settings.tiktok && <a href={settings.tiktok.startsWith('http') ? settings.tiktok : `https://tiktok.com/@${settings.tiktok.replace(/^@/, '')}`} target="_blank" rel="noreferrer"><Music2 size={16} /> TikTok</a>}
            {settings.snapchat && <a href={settings.snapchat.startsWith('http') ? settings.snapchat : `https://snapchat.com/add/${settings.snapchat.replace(/^@/, '')}`} target="_blank" rel="noreferrer"><Ghost size={16} /> Snapchat</a>}
            {settings.x && <a href={settings.x.startsWith('http') ? settings.x : `https://x.com/${settings.x.replace(/^@/, '')}`} target="_blank" rel="noreferrer"><X size={16} /> X</a>}
          </div>
        </section>
      </main>
      <footer>
        <span>© 2026 Happilee Luxury Wears</span>
        <span>Designed for the culture.</span>
      </footer>
    </div>
  );
}

function Admin() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [userEmail, setUserEmail] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginSubmitting, setLoginSubmitting] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(isAdminRecoveryUrl());
  const [recoverySubmitting, setRecoverySubmitting] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [authorized, setAuthorized] = useState(false);
  const [editing, setEditing] = useState<Post | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [activeSection, setActiveSection] = useState('dashboard');
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [subscribers, setSubscribers] = useState<Array<{ id: string; email: string; subscribedAt: string }>>([]);
  const [settings, setSettings] = useState({ brandName: 'Happilee Luxury Wears', tagline: 'Wear your energy.', contactEmail: '', instagram: '@happileeluxurywears', whatsapp: '2348101315719', tiktok: 'happysoul879', snapchat: 'happilee06', x: '', brandFont: 'editorial', logoUrl: '', paymentBankName: '', paymentAccountName: '', paymentAccountNumber: '' });
  const [settingsLoading, setSettingsLoading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  useEffect(() => {
    const { data: { subscription } } = auth.onAuthStateChange(event => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
        setNotice('Choose a new password for your admin account.');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    let active = true;
    const checkAccess = async () => {
      try {
        const user = await auth.getUser();
        if (!user?.email) {
          if (active) setAuthLoading(false);
          return;
        }
        const access = await api.get('/api/admin/check');
        if (active) {
          setUserEmail(user.email);
          setAuthorized(Boolean(access.data?.authorized));
        }
      } catch {
        if (active) setAuthorized(false);
      } finally {
        if (active) setAuthLoading(false);
      }
    };
    void checkAccess();
    return () => {
      active = false;
    };
  }, []);

  const signIn = async () => {
    setNotice('');
    setLoginSubmitting(true);
    try {
      await auth.signIn(loginEmail.trim(), loginPassword);
      const user = await auth.getUser();
      if (!user?.email) throw new Error('No email returned');
      const access = await api.get('/api/admin/check');
      if (access.data?.authorized) {
        setUserEmail(user.email);
        setAuthorized(true);
        await load();
      } else {
        setNotice('This account is not authorized for the admin dashboard.');
        await auth.signOut();
      }
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
      setNotice(code === 'invalid_credentials' ? 'The email or password is incorrect. Please try again.' : 'Admin sign-in was not completed. Please check your details and try again.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const requestPasswordReset = async () => {
    const email = loginEmail.trim();
    if (!email) {
      setNotice('Enter your admin email address first.');
      return;
    }
    setNotice('');
    setLoginSubmitting(true);
    try {
      await auth.sendPasswordReset(email);
      setNotice('If this email belongs to an account, a password reset link has been sent. Check your inbox and spam folder.');
    } catch {
      setNotice('We could not send the reset email. Check the email address and try again.');
    } finally {
      setLoginSubmitting(false);
    }
  };

  const saveNewPassword = async () => {
    if (newPassword.length < 8) {
      setNotice('Your new password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setNotice('The passwords do not match.');
      return;
    }
    setRecoverySubmitting(true);
    setNotice('');
    try {
      await auth.updatePassword(newPassword);
      setRecoveryMode(false);
      setNewPassword('');
      setConfirmNewPassword('');
      setLoginPassword('');
      setNotice('Your password has been updated. Sign in with your new password.');
      await auth.signOut();
    } catch {
      setNotice('We could not update your password. Please open the latest reset email and try again.');
    } finally {
      setRecoverySubmitting(false);
    }
  };

  const signOut = async () => {
    await auth.signOut();
    setAuthorized(false);
    setUserEmail('');
    setPosts([]);
  };

  const load = async () => {
    try {
      const [postsResponse, settingsResponse] = await Promise.all([
        api.get('/api/admin/posts'),
        api.get('/api/admin/settings'),
      ]);
      setPosts(Array.isArray(postsResponse.data?.posts) ? postsResponse.data.posts : []);
      if (settingsResponse.data?.settings) setSettings(current => ({ ...current, ...settingsResponse.data.settings }));
    } catch {
      setNotice('Unable to load admin data.');
    }
  };
  useEffect(() => {
    void load();
  }, []);
  const filtered = posts.filter(p =>
    `${p.title} ${p.category}`.toLowerCase().includes(query.toLowerCase())
  );
  useEffect(() => {
    if (!authorized) return;
    if (activeSection === 'dashboard' || activeSection === 'orders') api.get('/api/admin/orders').then(r => setOrders(Array.isArray(r.data?.orders) ? r.data.orders : [])).catch(() => setNotice('Unable to load orders.'));
    if (activeSection === 'dashboard' || activeSection === 'customers') api.get('/api/admin/customers').then(r => setCustomers(Array.isArray(r.data?.customers) ? r.data.customers : [])).catch(() => setNotice('Unable to load customers.'));
    if (activeSection === 'dashboard' || activeSection === 'subscribers') api.get('/api/admin/subscribers').then(r => setSubscribers(Array.isArray(r.data?.subscribers) ? r.data.subscribers : [])).catch(() => setNotice('Unable to load subscribers.'));
    if (activeSection === 'customers') api.get('/api/admin/customers').then(r => setCustomers(Array.isArray(r.data?.customers) ? r.data.customers : [])).catch(() => setNotice('Unable to load customers.'));
    if (activeSection !== 'settings') return;
    setSettingsLoading(true);
    api.get('/api/admin/settings').then(r => {
      if (r.data?.settings) setSettings(current => ({ ...current, ...r.data.settings }));
    }).catch(() => setNotice('Unable to load settings.')).finally(() => setSettingsLoading(false));
  }, [activeSection, authorized]);
  const knownSubscriberIds = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!authorized || activeSection !== 'subscribers') {
      knownSubscriberIds.current = null;
      return;
    }
    const refreshSubscribers = () => {
      api.get('/api/admin/subscribers')
        .then(r => {
          const nextSubscribers = Array.isArray(r.data?.subscribers) ? r.data.subscribers : [];
          const previousIds = knownSubscriberIds.current;
          if (previousIds) {
            const newSubscriber = nextSubscribers.find((subscriber: { id: string }) => !previousIds.has(subscriber.id));
            if (newSubscriber) {
              setNotice(`🔔 New subscriber: ${newSubscriber.email}`);
              setTimeout(() => setNotice(''), 5000);
            }
          }
          knownSubscriberIds.current = new Set(nextSubscribers.map((subscriber: { id: string }) => subscriber.id));
          setSubscribers(nextSubscribers);
        })
        .catch(() => undefined);
    };
    knownSubscriberIds.current = new Set(subscribers.map(subscriber => subscriber.id));
    const interval = window.setInterval(refreshSubscribers, 5000);
    return () => window.clearInterval(interval);
  }, [activeSection, authorized]);
  const uploadLogo = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setNotice('Please choose an image file.');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setNotice('Logo image must be 3MB or smaller.');
      return;
    }
    setLogoUploading(true);
    setNotice('');
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Could not read logo'));
        reader.readAsDataURL(file);
      });
      const response = await api.post('/api/admin/logo', { content: base64, contentType: file.type });
      if (!response.data?.saved) throw new Error('Upload failed');
      setSettings(current => ({ ...current, logoUrl: String(response.data.logoUrl ?? '') }));
      setNotice('Brand logo updated successfully.');
    } catch {
      setNotice('Could not update the brand logo. Please try again.');
    } finally {
      setLogoUploading(false);
    }
  };
  const saveSettings = async () => {
    setSettingsSaving(true);
    setNotice('');
    try {
      const response = await api.put('/api/admin/settings', settings);
      if (!response.data?.saved) throw new Error('Save failed');
      setSettings(current => ({ ...current, ...(response.data.settings ?? {}) }));
      setNotice('Settings saved successfully.');
    } catch {
      setNotice('Could not save settings. Please try again.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const save = async (data: Omit<Post, 'id'>, id?: string) => {
    try {
      if (id) await api.put(`/api/posts/${id}`, data);
      else await api.post('/api/posts', data);
      setShowForm(false);
      setEditing(null);
      setNotice(id ? 'Post updated.' : 'Post created.');
      await load();
    } catch {
      setNotice('Could not save post.');
    }
  };
  const remove = async (post: Post) => {
    if (!confirm(`Delete “${post.title}”?`)) return;
    try {
      await api.delete(`/api/posts/${post.id}`);
      setNotice('Post deleted.');
      await load();
    } catch {
      setNotice('Could not delete post.');
    }
  };
  const toggle = async (post: Post) => {
    try {
      await api.put(`/api/posts/${post.id}`, {
        ...post,
        published: !post.published,
      });
      setNotice(post.published ? 'Post unpublished.' : 'Post published.');
      await load();
    } catch {
      setNotice('Could not update post.');
    }
  };
  const goToAdminSection = (section: string) => {
    setActiveSection(section);
    setAdminMenuOpen(false);
  };
  const openMenuOrderDetails = () => {
    const order = selectedOrder ?? orders[0];
    if (!order) { setNotice('There are no orders to view yet.'); setAdminMenuOpen(false); return; }
    setSelectedOrder(order);
    setAdminMenuOpen(false);
  };
  const openMenuProductEditor = () => {
    const product = editing ?? posts[0];
    if (!product) { setNotice('Create a product first before opening the editor.'); setAdminMenuOpen(false); return; }
    setEditing(product);
    setShowForm(true);
    setAdminMenuOpen(false);
  };
  if (authLoading) {
    return <div className="admin admin-login-screen"><section className="admin-login-card"><p className="kicker">HAPPIL<span>EE</span> / PRIVATE ACCESS</p><h1>Admin portal</h1><p>Checking your secure access…</p></section></div>;
  }
  if (!authorized) {
    return <div className="admin admin-login-screen"><section className="admin-login-card"><p className="kicker">HAPPIL<span>EE</span> / PRIVATE ACCESS</p><h1>{recoveryMode ? 'Set a new password' : 'Admin sign in'}</h1><p>{recoveryMode ? 'Choose a new secure password for your store administrator account.' : 'Sign in with the authorized store administrator account to manage products, orders and settings.'}</p>
      {recoveryMode ? (
        <form onSubmit={e => { e.preventDefault(); void saveNewPassword(); }}>
          <label htmlFor="new-admin-password">New password</label><input id="new-admin-password" type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="At least 8 characters"/>
          <label htmlFor="confirm-admin-password">Confirm new password</label><input id="confirm-admin-password" type="password" autoComplete="new-password" minLength={8} required value={confirmNewPassword} onChange={e => setConfirmNewPassword(e.target.value)} placeholder="Enter your new password again"/>
          {notice && <p className="admin-login-error" role="alert">{notice}</p>}
          <button className="save-btn" type="submit" disabled={recoverySubmitting}>{recoverySubmitting ? 'Updating password…' : 'Update password'}</button>
        </form>
      ) : (
        <form onSubmit={e => { e.preventDefault(); void signIn(); }}>
          <label htmlFor="admin-email">Email address</label><input id="admin-email" type="email" autoComplete="username" required value={loginEmail} onChange={e => setLoginEmail(e.target.value)} placeholder="Admin email address"/>
          <label htmlFor="admin-password">Password</label><input id="admin-password" type="password" autoComplete="current-password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Your password"/>
          <button type="button" className="admin-forgot-link" onClick={() => void requestPasswordReset()} disabled={loginSubmitting}>{loginSubmitting ? 'Sending reset link…' : 'Forgot password?'}</button>
          {notice && <p className="admin-login-error" role="alert">{notice}</p>}
          <button className="save-btn" type="submit" disabled={loginSubmitting}>{loginSubmitting ? 'Signing in…' : 'Sign in securely'}</button>
        </form>
      )}
      <a className="admin-login-back" href="#">← Back to storefront</a></section></div>;
  }
  return (
    <div className="admin">
      <header className="admin-topbar">
        <a className="admin-topbar-brand" href="#">
          {settings.logoUrl ? <img className="admin-logo-image" src={settings.logoUrl} alt={settings.brandName} /> : <span className={`text-wordmark wordmark-${settings.brandFont}`}>{settings.brandName.split(' ')[0] || 'Happilee'}</span>}
        </a>
        <div className="admin-topbar-title"><strong>Admin Portal</strong><span>Control your store</span></div>
        <button type="button" className={adminMenuOpen ? 'admin-menu-toggle open' : 'admin-menu-toggle'} onClick={() => setAdminMenuOpen(current => !current)} aria-expanded={adminMenuOpen} aria-label="Open admin menu">
          {adminMenuOpen ? <X size={21} /> : <Menu size={21} />}
          <span>{adminMenuOpen ? 'Close' : 'Menu'}</span>
        </button>
      </header>
      {adminMenuOpen && (
        <div className="admin-menu-panel">
          <div className="admin-menu-heading"><div><p className="kicker">ADMIN NAVIGATION</p><strong>Manage Happilee Luxury Wears</strong></div><span>{userEmail}</span></div>
          <div className="admin-menu-grid">
            <button type="button" className={activeSection === 'dashboard' ? 'admin-menu-item active' : 'admin-menu-item'} onClick={() => goToAdminSection('dashboard')}><span>📊</span><b>Dashboard</b><small>Store overview</small></button>
            <button type="button" className={activeSection === 'posts' ? 'admin-menu-item active' : 'admin-menu-item'} onClick={() => goToAdminSection('posts')}><span>👕</span><b>Products / Posts</b><small>Manage catalog</small></button>
            <button type="button" className="admin-menu-item" onClick={openMenuProductEditor}><span>✏️</span><b>Product editing</b><small>Edit a product</small></button>
            <button type="button" className={activeSection === 'orders' ? 'admin-menu-item active' : 'admin-menu-item'} onClick={() => goToAdminSection('orders')}><span>📦</span><b>Orders</b><small>Manage purchases</small></button>
            <button type="button" className="admin-menu-item" onClick={openMenuOrderDetails}><span>🧾</span><b>Order details</b><small>View an order</small></button>
            <button type="button" className={activeSection === 'customers' ? 'admin-menu-item active' : 'admin-menu-item'} onClick={() => goToAdminSection('customers')}><span>👥</span><b>Customers</b><small>Customer records</small></button>
            <button type="button" className={activeSection === 'subscribers' ? 'admin-menu-item active' : 'admin-menu-item'} onClick={() => goToAdminSection('subscribers')}><span>📧</span><b>Subscribers</b><small>Newsletter list</small></button>
            <button type="button" className={activeSection === 'settings' ? 'admin-menu-item active' : 'admin-menu-item'} onClick={() => goToAdminSection('settings')}><span>⚙️</span><b>Settings</b><small>Store configuration</small></button>
          </div>
          <div className="admin-menu-footer"><a href="#">← Back to store</a><button type="button" onClick={() => { setAdminMenuOpen(false); void signOut(); }}>Sign out</button></div>
        </div>
      )}
      <section className={`admin-main ${activeSection !== 'posts' ? 'admin-hidden' : ''}`}>
        <header className="admin-head">
          <div>
            <p className="kicker">CONTENT MANAGEMENT</p>
            <h1>Posts</h1>
            <small>Signed in as {userEmail}</small>
          </div>
          <div className="admin-head-actions"><button className="admin-add" onClick={() => { setEditing(null); setShowForm(true); }}><Plus size={17} /> New post</button><button className="admin-signout" onClick={() => void signOut()}>Sign out</button></div>
        </header>
        {notice && (
          <div className="admin-notice">
            <Check size={15} />
            {notice}
            <button onClick={() => setNotice('')}>×</button>
          </div>
        )}
        <div className="admin-toolbar">
          <div className="admin-search">
            <Search size={16} />
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search posts..."
            />
          </div>
          <span>{posts.length} total posts</span>
        </div>
        <div className="post-table">
          <div className="table-row table-head">
            <span>Post</span>
            <span>Category</span>
            <span>Price</span>
            <span>Status</span>
            <span>Actions</span>
          </div>
          {filtered.map(p => (
            <div className="table-row" key={p.id}>
              <span className="post-name">
                <div className="mini-image">
                  {p.image ? <img src={p.image} alt="" /> : 'H'}
                </div>
                <strong>{p.title}</strong>
              </span>
              <span>{p.category}</span>
              <span>₦{p.price.toLocaleString()}</span>
              <span>
                <i className={p.published ? 'live-dot' : 'off-dot'} />
                {p.published ? 'Published' : 'Draft'}
              </span>
              <span className="actions">
                <button
                  title="Preview"
                  onClick={() => (window.location.hash = '')}
                >
                  <Eye size={16} />
                </button>
                <button
                  title="Edit"
                  onClick={() => {
                    setEditing(p);
                    setShowForm(true);
                  }}
                >
                  <Edit3 size={16} />
                </button>
                <button title="Publish" onClick={() => toggle(p)}>
                  <Check size={16} />
                </button>
                <button title="Delete" onClick={() => remove(p)}>
                  <Trash2 size={16} />
                </button>
              </span>
            </div>
          ))}
        </div>
      </section>
      {activeSection === 'dashboard' && (
        <section className="admin-main admin-secondary">
          <header className="admin-head"><div><p className="kicker">STORE OVERVIEW</p><h1>Dashboard</h1><small>Quick view of Happilee Luxury Wears.</small></div></header>
          {notice && <div className="admin-notice"><Check size={15} />{notice}<button type="button" onClick={() => setNotice('')}>×</button></div>}
          <div className="dashboard-grid">
            <div className="dashboard-card"><span>Total orders</span><strong>{orders.length}</strong><small>All recorded orders</small></div>
            <div className="dashboard-card"><span>Total sales</span><strong>₦{orders.reduce((sum, order) => sum + Number(order.total || 0), 0).toLocaleString()}</strong><small>Order totals</small></div>
            <div className="dashboard-card"><span>Pending orders</span><strong>{orders.filter(order => order.status === 'Pending').length}</strong><small>Need attention</small></div>
            <div className="dashboard-card"><span>Low stock</span><strong>{posts.filter(post => Number(post.stock ?? 10) > 0 && Number(post.stock ?? 10) <= 3).length}</strong><small>3 units or fewer</small></div>
            <div className="dashboard-card"><span>Products</span><strong>{posts.length}</strong><small>Catalog items</small></div>
            <div className="dashboard-card"><span>Subscribers</span><strong>{subscribers.length}</strong><small>Drop notification list</small></div>
          </div>
          <div className="dashboard-panels">            <div className="dashboard-panel"><div className="dashboard-panel-head"><div><p className="kicker">RECENT ORDERS</p><h2>Latest activity</h2></div><button type="button" onClick={() => setActiveSection('orders')}>View all</button></div>{orders.length === 0 ? <p className="dashboard-muted">No orders yet.</p> : orders.slice(0,5).map(order => <button type="button" className="dashboard-order" key={order.id} onClick={() => setSelectedOrder(order)}><span><strong>#{order.id.slice(0,8)}</strong><small>{order.customerName}</small></span><span><b>₦{order.total.toLocaleString()}</b><small>{order.status}</small></span></button>)}</div>
            <div className="dashboard-panel"><div className="dashboard-panel-head"><div><p className="kicker">INVENTORY</p><h2>Stock watch</h2></div><button type="button" onClick={() => setActiveSection('posts')}>Manage</button></div>{posts.filter(post => Number(post.stock ?? 10) <= 3).slice(0,6).map(post => <div className="dashboard-stock" key={post.id}><span>{post.title}</span><b>{Number(post.stock ?? 10) <= 0 ? 'Sold out' : `${Number(post.stock ?? 10)} left`}</b></div>)}{posts.filter(post => Number(post.stock ?? 10) <= 3).length === 0 && <p className="dashboard-muted">No low-stock products right now.</p>}</div>
          </div>
        </section>
      )}
      {activeSection !== 'posts' && activeSection !== 'dashboard' && (
        <section className="admin-main admin-secondary">
          {activeSection === 'orders' && <>
            <header className="admin-head"><div><p className="kicker">STORE MANAGEMENT</p><h1>Orders</h1><small>Order management is ready for your checkout workflow.</small></div></header>\n            {notice && <div className="admin-notice"><Check size={15} />{notice}<button type="button" onClick={() => setNotice('')}>×</button></div>}
            {orders.length === 0 ? <div className="admin-empty"><h2>No orders yet</h2><p>Orders will appear here when customers complete checkout.</p></div> : <div className="post-table"><div className="table-row table-head"><span>Order</span><span>Customer</span><span>Total</span><span>Status</span><span>Action</span></div>{orders.map(order => <div className="table-row" key={order.id}><span><strong>#{order.id.slice(0, 8)}</strong></span><span>{order.customerName}<small>{order.email}</small></span><span>₦{order.total.toLocaleString()}</span><span><strong>{order.paymentStatus ?? 'Awaiting payment'}</strong>{order.paymentReference && <small>Ref: {order.paymentReference}</small>}</span><span><button type="button" className="order-view-btn" onClick={() => setSelectedOrder(order)}>View details</button><select value={order.status} onChange={async e => { const status = e.target.value as Order['status']; try { await api.put(`/api/admin/orders/${order.id}`, { status }); setOrders(current => current.map(item => item.id === order.id ? { ...item, status } : item)); setNotice('Order status updated.'); } catch { setNotice('Could not update order status.'); } }}><option>Pending</option><option>Confirmed</option><option>Shipped</option><option>Completed</option></select><select value={order.paymentStatus ?? 'Awaiting payment'} onChange={async e => { const paymentStatus = e.target.value as Order['paymentStatus']; try { await api.put(`/api/admin/orders/${order.id}`, { paymentStatus }); setOrders(current => current.map(item => item.id === order.id ? { ...item, paymentStatus } : item)); setNotice('Payment status updated.'); } catch { setNotice('Could not update payment status.'); } }}><option>Awaiting payment</option><option>Payment reported</option><option>Payment confirmed</option></select></span></div>)}</div>}
          </>}
          {activeSection === 'customers' && <>
            <header className="admin-head"><div><p className="kicker">CUSTOMER MANAGEMENT</p><h1>Customers</h1><small>Customer records will be collected from completed orders.</small></div></header>
            {notice && <div className="admin-notice"><Check size={15} />{notice}<button type="button" onClick={() => setNotice('')}>×</button></div>}
            {customers.length === 0 ? <div className="admin-empty"><h2>No customers yet</h2><p>Customers will appear here once an order is placed.</p></div> : <div className="post-table"><div className="table-row table-head"><span>Name</span><span>Email</span><span>Phone</span><span>Address</span><span>Last order</span></div>{customers.map(customer => <div className="table-row" key={customer.id}><span><strong>{customer.name}</strong></span><span>{customer.email}</span><span>{customer.phone}</span><span>{customer.address}</span><span>{new Date(customer.lastOrderAt).toLocaleDateString()}</span></div>)}</div>}
          </>}
          {activeSection === 'subscribers' && <>
            <header className="admin-head"><div><p className="kicker">AUDIENCE MANAGEMENT</p><h1>Subscribers</h1><small>People who joined the Happilee drop notification list.</small></div></header>
            {notice && <div className="admin-notice"><Check size={15} />{notice}<button type="button" onClick={() => setNotice('')}>×</button></div>}
            {subscribers.length === 0 ? <div className="admin-empty"><h2>No subscribers yet</h2><p>New newsletter signups will appear here automatically.</p></div> : <div className="post-table"><div className="table-row table-head"><span>Email</span><span>Joined</span></div>{subscribers.map(subscriber => <div className="table-row" key={subscriber.id}><span><strong>{subscriber.email}</strong></span><span>{new Date(subscriber.subscribedAt).toLocaleDateString()}</span></div>)}</div>}
          </>}
          {activeSection === 'settings' && <>
            <header className="admin-head"><div><p className="kicker">STORE CONFIGURATION</p><h1>Settings</h1><small>Update the information shown across your brand.</small></div><button type="button" className="admin-add" disabled={settingsSaving} onClick={() => void saveSettings()}>{settingsSaving ? 'Saving…' : 'Save settings'}</button></header>
            {notice && <div className="admin-notice"><Check size={15} />{notice}<button type="button" onClick={() => setNotice('')}>×</button></div>}
            <div className="settings-card">
              <div className="logo-settings">
                <div>
                  <strong>Brand logo</strong>
                  <p>Upload the logo you want displayed on the storefront and admin dashboard.</p>
                </div>
                <div className="logo-preview">
                  {settings.logoUrl ? <img src={settings.logoUrl} alt="Current brand logo" /> : <span className={`text-wordmark wordmark-${settings.brandFont}`}>{settings.brandName.split(' ')[0] || 'Happilee'}</span>}
                </div>
                <label className="logo-upload-label">
                  <span>{logoUploading ? 'Uploading…' : 'Choose logo image'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" disabled={logoUploading} onChange={e => { const file = e.target.files?.[0]; if (file) void uploadLogo(file); e.currentTarget.value = ''; }} />
                </label>
                <p className="settings-note">PNG, JPG, WEBP, or SVG · max 3MB</p>
              </div>
              <label>Brand name / wordmark text<input value={settings.brandName} onChange={e => setSettings({ ...settings, brandName: e.target.value })} /><span className="settings-note">This text appears as the editable wordmark when no uploaded logo is being used.</span></label>
              <label>Wordmark font<select value={settings.brandFont} onChange={e => setSettings({ ...settings, brandFont: e.target.value })}><option value="editorial">Editorial Serif</option><option value="classic">Classic Serif</option><option value="modern">Modern Sans</option><option value="luxury">Luxury Italic</option><option value="minimal">Minimal Sans</option><option value="typewriter">Typewriter</option></select><span className={`wordmark-font-preview wordmark-${settings.brandFont}`}>{settings.brandName.split(' ')[0] || 'Happilee'}</span><span className="settings-note">Choose a font style for the Happilee text. Your selection is saved with the brand settings.</span></label>
              <label>Tagline<input value={settings.tagline} onChange={e => setSettings({ ...settings, tagline: e.target.value })} /></label>
              <label>Contact email<input type="email" value={settings.contactEmail} onChange={e => setSettings({ ...settings, contactEmail: e.target.value })} placeholder="your@email.com" /></label>
              <label>Instagram handle or link<input value={settings.instagram} onChange={e => setSettings({ ...settings, instagram: e.target.value })} placeholder="@happileeluxurywears" /></label>
              <label>WhatsApp number or link<input value={settings.whatsapp} onChange={e => setSettings({ ...settings, whatsapp: e.target.value })} placeholder="2348012345678 or https://wa.me/..." /></label>
              <label>TikTok username or link<input value={settings.tiktok} onChange={e => setSettings({ ...settings, tiktok: e.target.value })} placeholder="@happileeluxurywears" /></label>
              <label>Snapchat username or link<input value={settings.snapchat} onChange={e => setSettings({ ...settings, snapchat: e.target.value })} placeholder="happileeluxurywears" /></label>
              <label>X username or link<input value={settings.x} onChange={e => setSettings({ ...settings, x: e.target.value })} placeholder="@happileeluxurywears" /></label><div className="payment-settings"><strong>Bank transfer payment details</strong><p>Enter the Nigerian bank account where customers should send payment. These details are shown at checkout.</p><label>Bank name<input value={settings.paymentBankName} onChange={e => setSettings({ ...settings, paymentBankName: e.target.value })} placeholder="Your bank name" /></label><label>Account name<input value={settings.paymentAccountName} onChange={e => setSettings({ ...settings, paymentAccountName: e.target.value })} placeholder="Account holder name" /></label><label>Account number<input inputMode="numeric" value={settings.paymentAccountNumber} onChange={e => setSettings({ ...settings, paymentAccountNumber: e.target.value.replace(/\D/g, '').slice(0, 20) })} placeholder="Your account number" /></label><p className="settings-note">These details are saved in your store settings and are not put into frontend source code.</p></div>
              {settingsLoading && <p className="settings-note">Loading saved settings…</p>}
              <p className="settings-note">Admin login remains protected by the server-side authorized account.</p>
            </div>
          </>}
        </section>
      )}
      {selectedOrder && (
        <OrderDetails order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      )}
      {showForm && (
        <PostForm
          post={editing}
          onClose={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSave={save}
        />
      )}
    </div>
  );
}

function OrderDetails({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  return (
    <div className="modal-backdrop">
      <div className="order-details-modal">
        <div className="modal-title"><div><p className="kicker">ORDER DETAILS</p><h2>#{order.id.slice(0, 8)}</h2></div><button type="button" onClick={onClose}><X size={18} /></button></div>
        <div className="order-detail-status"><span>{order.status}</span><span>{order.paymentStatus ?? 'Awaiting payment'}</span></div>
        <div className="order-detail-grid">
          <div><p className="kicker">CUSTOMER</p><strong>{order.customerName}</strong><span>{order.email}</span><span>{order.phone}</span></div>
          <div><p className="kicker">DELIVERY</p><span>{order.address}</span></div>
          <div><p className="kicker">PAYMENT</p><span>Method: {order.paymentMethod === 'bank_transfer' ? 'Bank transfer' : 'WhatsApp'}</span><span>Reference: {order.paymentReference || 'Not provided'}</span><span>Status: {order.paymentStatus ?? 'Awaiting payment'}</span></div>
          <div><p className="kicker">ORDER DATE</p><span>{new Date(order.createdAt).toLocaleString()}</span></div>
        </div>
        <div className="order-detail-items"><p className="kicker">ITEMS</p>{order.items.map((item, index) => <div className="order-detail-item" key={`${item.postId}-${item.size ?? ''}-${index}`}><div className="order-detail-thumb">{item.image ? <img src={item.image} alt="" /> : 'H'}</div><div><strong>{item.title}</strong><span>{item.size ? `Size: ${item.size}` : 'One size'}</span><span>Quantity: {item.quantity}</span></div><b>₦{(item.price * item.quantity).toLocaleString()}</b></div>)}</div>
        <div className="order-detail-total"><span>Total</span><strong>₦{order.total.toLocaleString()}</strong></div>
      </div>
    </div>
  );
}

function PostForm({
  post,
  onClose,
  onSave,
}: {
  post: Post | null;
  onClose: () => void;
  onSave: (data: Omit<Post, 'id'>, id?: string) => void;
}) {
  const [form, setForm] = useState<Omit<Post, 'id'>>(
    post
      ? { ...post }
      : {
          title: '',
          description: '',
          category: 'T-Shirts',
          price: 0,
          image: '',
          imagePath: '',
          published: false,
          sizes: ['S', 'M', 'L', 'XL'],
          stock: 10,
        }
  );
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState('');
  const change = (
    key: keyof Omit<Post, 'id'>,
    value: string | number | boolean
  ) => setForm(f => ({ ...f, [key]: value }));
  const uploadImage = async (file: File) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setImageError('Please choose a JPG, PNG, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Post image must be 5MB or smaller.');
      return;
    }
    setImageUploading(true);
    setImageError('');
    try {
      const content = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Could not read image'));
        reader.readAsDataURL(file);
      });
      const response = await api.post('/api/admin/post-image', { content, contentType: file.type });
      if (!response.data?.saved || !response.data?.imagePath) throw new Error('Upload failed');
      setForm(current => ({ ...current, image: String(response.data.imageUrl ?? ''), imagePath: String(response.data.imagePath) }));
    } catch {
      setImageError('Could not upload the image. Please try again.');
    } finally {
      setImageUploading(false);
    }
  };
  return (
    <div className="modal-backdrop">
      <div className="post-modal">
        <div className="modal-title">
          <h2>{post ? 'Edit post' : 'Create post'}</h2>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <label>
          Title
          <input
            value={form.title}
            onChange={e => change('title', e.target.value)}
            placeholder="Product title"
          />
        </label>
        <label>
          Description
          <textarea
            rows={3}
            value={form.description}
            onChange={e => change('description', e.target.value)}
            placeholder="Short description"
          />
        </label>
        <div className="two-fields">
          <label>
            Category
            <select
              value={form.category}
              onChange={e => change('category', e.target.value)}
            >
              {PRODUCT_CATEGORIES.map(category => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label>
            Price
            <input
              type="number"
              value={form.price}
              onChange={e => change('price', Number(e.target.value))}
            />
          </label>
        </div>
        <div className="post-image-upload">
          <div className="post-image-copy">
            <strong>Post image</strong>
            <span>Choose the product photo directly from your computer.</span>
          </div>
          {form.image && (
            <div className="post-image-preview">
              <img src={form.image} alt="Post preview" />
            </div>
          )}
          <label className="post-upload-label">
            <span>{imageUploading ? 'Uploading…' : post?.image ? 'Replace image' : 'Choose image'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={imageUploading}
              onChange={e => {
                const file = e.target.files?.[0];
                if (file) void uploadImage(file);
                e.currentTarget.value = '';
              }}
            />
          </label>
          <span className="settings-note">JPG, PNG, or WEBP · max 5MB</span>
          {imageError && <span className="image-upload-error">{imageError}</span>}
        </div>
        <div className="two-fields">
          <label>
            Stock quantity
            <input type="number" min="0" value={Number(form.stock ?? 10)} onChange={e => change('stock', Math.max(0, Number(e.target.value)))} />
          </label>
          <label>
            Sizes
            <input value={(form.sizes ?? []).join(', ')} onChange={e => setForm(current => ({ ...current, sizes: e.target.value.split(',').map(size => size.trim()).filter(Boolean) }))} placeholder="S, M, L, XL" />
          </label>
        </div>
        <label className="check-field">
          <input
            type="checkbox"
            checked={form.published}
            onChange={e => change('published', e.target.checked)}
          />{' '}
          Publish on storefront
        </label>
        <button
          className="save-btn"
          disabled={imageUploading}
          onClick={() =>
            form.title.trim() && form.price > 0
              ? onSave(form, post?.id)
              : undefined
          }
        >
          {post ? 'Save changes' : 'Create post'}
        </button>
      </div>
    </div>
  );
}

export default App;
