'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function CurationSidebar() {
  const path = usePathname();
  const isActive = (h: string) => path === h || path?.startsWith(h + '/');

  return (
    <div
      style={{
        width: '100%',
        background: 'white',
        borderRight: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '16px',
          borderBottom: '1px solid #f3f4f6',
          display: 'flex',
          gap: '10px',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            width: '36px',
            height: '36px',
            background: '#8b5cf6',
            borderRadius: '10px',
            display: 'grid',
            placeItems: 'center',
            color: 'white',
            fontWeight: 'bold',
          }}
        >
          Ç
        </div>
        <div>
          <div style={{ fontWeight: '800', fontSize: '13px' }}>Circassian Lexicon</div>
          <div style={{ fontSize: '11px', opacity: 0.6 }}>Admin Curation · v0.3</div>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '12px', flex: 1, overflow: 'auto' }}>
        {/* SÖZLÜK */}
        <div style={{ fontSize: '10px', letterSpacing: '1px', opacity: 0.4, fontWeight: '800', margin: '12px 8px' }}>
          SÖZLÜK
        </div>
        <Link
          href="/admin/curation/roots"
          style={{
            display: 'flex',
            padding: '8px 12px',
            borderRadius: '10px',
            textDecoration: 'none',
            color: '#374151',
            fontSize: '13px',
            gap: '8px',
            background: isActive('/admin/curation/roots') ? '#ecfdf5' : 'transparent',
            fontWeight: isActive('/admin/curation/roots') ? '600' : 'normal',
          }}
        >
          🌿 Kökler
        </Link>
        <Link
          href="/admin/curation/family"
          style={{
            display: 'flex',
            padding: '8px 12px',
            borderRadius: '10px',
            textDecoration: 'none',
            color: '#374151',
            fontSize: '13px',
            gap: '8px',
            background: isActive('/admin/curation/family') ? '#eff6ff' : 'transparent',
            fontWeight: isActive('/admin/curation/family') ? '600' : 'normal',
          }}
        >
          👨‍👩‍👧 Aileler
        </Link>
        <Link
          href="/admin/curation/concepts"
          style={{
            display: 'flex',
            padding: '8px 12px',
            borderRadius: '10px',
            background: isActive('/admin/curation/concepts') ? '#0f172a' : 'transparent',
            color: isActive('/admin/curation/concepts') ? 'white' : '#374151',
            textDecoration: 'none',
            fontSize: '13px',
            gap: '8px',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontWeight: '600',
          }}
        >
          <span>💡 Kavramlar</span>
          <span style={{ background: '#8b5cf6', color: 'white', padding: '2px 8px', borderRadius: '999px', fontSize: '11px' }}>
            7387
          </span>
        </Link>

        {/* KÜRASYON */}
        <div style={{ fontSize: '10px', letterSpacing: '1px', opacity: 0.4, fontWeight: '800', margin: '20px 8px 12px' }}>
          KÜRASYON
        </div>
        <Link
          href="/admin/curation"
          style={{
            display: 'flex',
            padding: '8px 12px',
            borderRadius: '10px',
            textDecoration: 'none',
            color: '#374151',
            fontSize: '13px',
            gap: '8px',
            background: path === '/admin/curation' ? '#f3f4f6' : 'transparent',
            fontWeight: path === '/admin/curation' ? '600' : 'normal',
          }}
        >
          📁 Kürasyon Paneli
        </Link>

        <div style={{ marginLeft: '16px', borderLeft: '1px solid #f3f4f6', paddingLeft: '12px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <Link
            href="/admin/curation/new"
            style={{
              display: 'flex',
              padding: '6px 12px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '13px',
              color: '#059669',
              fontWeight: '600',
              gap: '6px',
              background: isActive('/admin/curation/new') ? '#ecfdf5' : 'transparent',
            }}
          >
            ➕ Yeni Kelime
          </Link>
          <Link
            href="/admin/curation/single"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '6px 12px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '13px',
              color: '#374151',
              background: isActive('/admin/curation/single') ? '#fff7ed' : 'transparent',
            }}
          >
            <span>· Tekli</span>
            <span style={{ background: '#8b5cf6', color: 'white', padding: '2px 6px', borderRadius: '999px', fontSize: '10px' }}>28437</span>
          </Link>
          <Link
            href="/admin/curation/bulk"
            style={{
              display: 'flex',
              padding: '6px 12px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '13px',
              color: '#374151',
              gap: '6px',
              background: isActive('/admin/curation/bulk') ? '#f3f4f6' : 'transparent',
            }}
          >
            ≋ Toplu
          </Link>
          <Link
            href="/admin/curation/csv"
            style={{
              display: 'flex',
              padding: '6px 12px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '13px',
              color: '#374151',
              gap: '6px',
              background: isActive('/admin/curation/csv') ? '#f3f4f6' : 'transparent',
            }}
          >
            📄 Csv
          </Link>
        </div>

        {/* SYSTEM */}
        <div style={{ fontSize: '10px', letterSpacing: '1px', opacity: 0.4, fontWeight: '800', margin: '20px 8px 12px' }}>
          SYSTEM
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <Link
            href="/admin/moderasyon"
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '8px 12px',
              borderRadius: '10px',
              textDecoration: 'none',
              color: '#7c3aed',
              fontSize: '13px',
              fontWeight: '600',
              background: '#f5f3ff',
            }}
          >
            <span>💡 Kelime Önerileri</span>
          </Link>
          {/* YÖNETİM — tek giriş, altında 4 pano açılır liste */}
          <details
            style={{
              padding: '8px 12px',
              borderRadius: '10px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
            }}
          >
            <summary
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '600',
                color: '#0f172a',
                listStyle: 'none',
              }}
            >
              <span>📊 Yönetim</span>
              <span style={{ background: '#0f172a', color: 'white', padding: '2px 8px', borderRadius: '999px', fontSize: '10px' }}>4 pano</span>
            </summary>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '8px' }}>
              <Link
                href="/admin/yonetim"
                style={{ padding: '6px 10px', borderRadius: '8px', textDecoration: 'none', color: '#0f172a', fontSize: '12px', fontWeight: '600', background: '#eef2ff' }}
              >
                🏠 Yönetim Merkezi
              </Link>
              <Link
                href="/admin/yonetim/executive"
                style={{ padding: '6px 10px', borderRadius: '8px', textDecoration: 'none', color: '#6d28d9', fontSize: '12px', fontWeight: '500' }}
              >
                📋 Günlük Özet
              </Link>
              <Link
                href="/admin/yonetim/governance"
                style={{ padding: '6px 10px', borderRadius: '8px', textDecoration: 'none', color: '#2563eb', fontSize: '12px', fontWeight: '500' }}
              >
                ⚖️ Kararlar ve İşler
              </Link>
              <Link
                href="/admin/yonetim/intelligence"
                style={{ padding: '6px 10px', borderRadius: '8px', textDecoration: 'none', color: '#b45309', fontSize: '12px', fontWeight: '500' }}
              >
                💡 Öneriler
              </Link>
              <Link
                href="/admin/yonetim/operations"
                style={{ padding: '6px 10px', borderRadius: '8px', textDecoration: 'none', color: '#059669', fontSize: '12px', fontWeight: '500' }}
              >
                ❤️ Sistem Sağlığı
              </Link>
            </div>
          </details>
          <div style={{ height: '1px', background: '#f3f4f6', margin: '8px 12px' }} />
          <div style={{ padding: '6px 12px', fontSize: '12px', opacity: 0.6 }}>🗄 _meta · v0.3</div>
          <div style={{ padding: '6px 12px', fontSize: '12px', opacity: 0.6 }}>🕒 Audit Log</div>
          <div style={{ padding: '6px 12px', fontSize: '12px', color: '#8b5cf6' }}>🛡 Dry-run zorunlu</div>
        </div>
      </div>
    </div>
  );
}