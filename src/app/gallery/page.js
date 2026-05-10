'use client';
import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import PageHero from '@/components/sections/PageHero';
import { Image as ImageIcon, Video, Loader2 } from 'lucide-react';
import styles from '@/styles/inner-pages.module.css';
import { supabase } from '@/lib/supabaseClient';

function GalleryContent() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('All');
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category');

  const categories = [
    'All',
    'Fire Safety',
    'Road Safety',
    'Health & Wellness',
    'Industrial Safety',
    'Disaster Management',
    'Accident Investigation',
    'Videos'
  ];

  useEffect(() => {
    fetchGallery();
  }, []);

  // Handle category filtering from URL parameters
  useEffect(() => {
    if (categoryParam) {
      const formattedParam = categoryParam.toLowerCase();
      const matchedCategory = categories.find(cat => 
        cat.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-') === formattedParam
      );
      if (matchedCategory) {
        setActiveTab(matchedCategory);
      }
    }
  }, [categoryParam]);

  async function fetchGallery() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('site_images')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (err) {
      console.error('Error fetching gallery:', err.message);
    } finally {
      setLoading(false);
    }
  }

  const filteredItems = activeTab === 'All' 
    ? items.filter(item => !item.is_video) // Hide videos from the main gallery grid unless 'Videos' tab is selected
    : activeTab === 'Videos'
      ? items.filter(item => item.is_video)
      : items.filter(item => item.category.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-') === activeTab.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-'));

  return (
    <>
      <PageHero
        title="Our Gallery"
        description="Explore our safety training sessions, equipment showcases and field activities"
        breadcrumbs={[{ label: 'Gallery' }]}
      />

      <section className={styles.pageContent}>
        <div className={styles.pageInner}>
          <div className={styles.tabBar} style={{ display: 'flex', gap: '10px', overflowX: 'auto', paddingBottom: '10px', whiteSpace: 'nowrap' }}>
            {categories.map((cat) => (
              <button 
                key={cat}
                className={`${styles.tabBtn} ${activeTab === cat ? styles.tabBtnActive : ''}`}
                onClick={() => setActiveTab(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0', color: 'var(--color-primary)' }}>
              <Loader2 className="animate-spin" size={40} />
            </div>
          ) : filteredItems.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--color-gray-500)' }}>
              <ImageIcon size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
              <p>No {activeTab.toLowerCase()} found yet.</p>
            </div>
          ) : (
            <div className={styles.galleryGrid}>
              {filteredItems.map((item) => (
                <div key={item.id} className={styles.galleryItem}>
                  {item.is_video ? (
                    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: '250px' }}>
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--color-gray-900)', color: 'white' }}>
                        <Video size={40} />
                        <p style={{ marginTop: '10px', fontSize: '0.8rem', padding: '0 20px', textAlign: 'center' }}>{item.name}</p>
                        <a href={item.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm" style={{ marginTop: '15px' }}>Watch Video</a>
                      </div>
                    </div>
                  ) : (
                    <>
                      <img 
                        src={item.url} 
                        alt={item.name} 
                        loading="lazy"
                      />
                      <div className={styles.galleryOverlay}>
                        <span>{item.name}</span>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab !== 'Videos' && items.some(i => i.is_video) && (
            <>
              <div className="section-title" style={{ marginTop: 'var(--space-4xl)' }}>
                <h2>Highlighted Videos</h2>
                <p>Watch our latest safety training and drill highlights</p>
              </div>
              <div className={styles.cardsGrid} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                {items.filter(i => i.is_video).slice(0, 3).map((item) => (
                  <div key={item.id} className={styles.productCard}>
                    <div className={styles.productImage} style={{ background: 'var(--color-gray-900)', color: 'var(--color-white)', height: '200px' }}>
                      <Video size={40} />
                    </div>
                    <div className={styles.productBody}>
                      <h3>{item.name}</h3>
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className={styles.serviceLink}>
                        Watch Now
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}

export default function GalleryPage() {
  return (
    <Suspense fallback={
      <div style={{ display: 'flex', justifyContent: 'center', padding: '100px 0' }}>
        <Loader2 className="animate-spin" size={40} />
      </div>
    }>
      <GalleryContent />
    </Suspense>
  );
}
