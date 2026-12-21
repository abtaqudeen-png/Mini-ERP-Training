
import type { Meta, StoryObj } from '@storybook/react-vite'

// بيانات الهوية البصرية المعتمدة
const colors = [
  { name: 'اللون الأساسي', value: '#2563EB' },
  { name: 'الأزرق الثانوي', value: '#3B82F6' },
  { name: 'خلفية النظام', value: '#F8FAFC' },
  { name: 'سطح البطاقات', value: '#FFFFFF' },
  { name: 'الخلفية الثانوية', value: '#F1F5F9' },
  { name: 'النص الأساسي', value: '#0F172A' },
  { name: 'النص الثانوي', value: '#64748B' },
  { name: 'النص الخافت', value: '#94A3B8' },
  { name: 'الحدود', value: '#E2E8F0' },
  { name: 'النجاح', value: '#16A34A' },
  { name: 'التحذير', value: '#F59E0B' },
  { name: 'الخطأ', value: '#EF4444' },
]

const fontSizes = [
  { name: 'صغير جدًا', size: 12 },
  { name: 'صغير', size: 14 },
  { name: 'عادي', size: 16 },
  { name: 'متوسط', size: 18 },
  { name: 'عنوان فرعي', size: 20 },
  { name: 'عنوان', size: 24 },
  { name: 'عنوان رئيسي', size: 30 },
]

const spacing = [4, 8, 12, 16, 20, 24, 32, 40, 48, 64]
const radii = [4, 8, 12, 16, 9999]

function DesignSystemGallery() {
  return (
    <main dir="rtl" style={{
      fontFamily: 'var(--font-family-base)',
      color: '#0F172A',
      background: '#F8FAFC',
      padding: 24,
      borderRadius: 12,
    }}>
      <header style={{ marginBottom: 32 }}>
        <div style={{ color: '#2563EB', fontWeight: 700 }}>
          نظام إدارة الفواتير
        </div>
        <h1 style={{ fontSize: 30, margin: '8px 0' }}>
          دليل الهوية البصرية
        </h1>
        <p style={{ color: '#64748B', margin: 0 }}>
          مرجع الألوان والخطوط والمسافات والعناصر الأساسية للنظام.
        </p>
      </header>

      <section style={{ marginBottom: 36 }}>
        <h2>الألوان المعتمدة</h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
          gap: 12,
        }}>
          {colors.map((color) => (
            <div key={color.name} style={{
              background: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: 10,
              overflow: 'hidden',
            }}>
              <div style={{
                height: 68,
                background: color.value,
                borderBottom: '1px solid #E2E8F0',
              }} />
              <div style={{ padding: 10 }}>
                <strong>{color.name}</strong>
                <div dir="ltr" style={{
                  color: '#64748B',
                  fontSize: 12,
                  marginTop: 4,
                }}>
                  {color.value}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 36 }}>
        <h2>الخطوط والأحجام</h2>
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 10,
          padding: 20,
        }}>
          {fontSizes.map((font) => (
            <div key={font.size} style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 16,
              padding: '12px 0',
              borderBottom: '1px solid #F1F5F9',
            }}>
              <span style={{ fontSize: font.size }}>
                نظام إدارة الفواتير
              </span>
              <span style={{
                color: '#64748B',
                fontSize: 12,
                whiteSpace: 'nowrap',
              }}>
                {font.name} — {font.size}px
              </span>
            </div>
          ))}
          <div style={{ marginTop: 16 }}>
            <strong>الأوزان المعتمدة</strong>
            <p style={{ fontWeight: 400 }}>Tajawal Regular — 400</p>
            <p style={{ fontWeight: 500 }}>Tajawal Medium — 500</p>
            <p style={{ fontWeight: 700 }}>Tajawal Bold — 700</p>
          </div>
        </div>
      </section>

      <section style={{ marginBottom: 36 }}>
        <h2>نظام المسافات</h2>
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 10,
          padding: 20,
        }}>
          {spacing.map((value) => (
            <div key={value} style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              marginBottom: 12,
            }}>
              <span style={{ width: 42, fontSize: 12 }}>{value}px</span>
              <div style={{
                width: value * 2,
                height: 18,
                background: '#2563EB',
                borderRadius: 4,
              }} />
            </div>
          ))}
        </div>
      </section>

      <section style={{ marginBottom: 36 }}>
        <h2>استدارة الحواف</h2>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 20,
          background: '#FFFFFF',
          padding: 20,
          border: '1px solid #E2E8F0',
          borderRadius: 10,
        }}>
          {radii.map((value) => (
            <div key={value} style={{ textAlign: 'center' }}>
              <div style={{
                width: 72,
                height: 56,
                background: '#DBEAFE',
                border: '1px solid #2563EB',
                borderRadius: value,
              }} />
              <small>{value === 9999 ? 'دائري' : `${value}px`}</small>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>الظلال</h2>
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 24,
          padding: 20,
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: 10,
        }}>
          {[
            ['خفيف', '0 1px 2px rgba(15,23,42,.08)'],
            ['متوسط', '0 4px 12px rgba(15,23,42,.10)'],
            ['كبير', '0 8px 24px rgba(15,23,42,.12)'],
          ].map(([name, shadow]) => (
            <div key={name} style={{
              width: 130,
              height: 76,
              display: 'grid',
              placeItems: 'center',
              borderRadius: 8,
              boxShadow: shadow,
              border: '1px solid #F1F5F9',
            }}>
              {name}
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

const meta = {
  title: 'دليل النظام/الهوية البصرية',
  component: DesignSystemGallery,
  parameters: {
    controls: { disable: true },
  },
} satisfies Meta<typeof DesignSystemGallery>

export default meta

type Story = StoryObj<typeof meta>

export const دليل_الهوية: Story = {}
