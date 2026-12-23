// الهيكل العام للتطبيق: قائمة جانبية وشريط علوي ومنطقة محتوى
// جميع الشاشات المستقبلية تُعرض داخل منطقة المحتوى عبر Outlet
import { useState } from 'react'
import { Button, Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  AppstoreOutlined,
  FileTextOutlined,
  OrderedListOutlined,
  SettingOutlined,
  TeamOutlined,
} from '@ant-design/icons'
import { Outlet, useLocation, useNavigate, useNavigation } from 'react-router'

import logo from '../../assets/logo.svg'
import PageLoading from './PageLoading'
import './AppLayout.css'

const { Header, Sider, Content } = Layout

// عناصر التنقل الرئيسية
// عند إضافة شاشة جديدة: أضف عنصرًا هنا ومسارًا مقابلًا في routes.tsx
const navItems = [
  {
    key: '/',
    icon: <DashboardOutlined />,
    label: 'لوحة التحكم',
  },
  {
    key: '/customers',
    icon: <TeamOutlined />,
    label: 'العملاء',
  },
  {
    key: '/products',
    icon: <AppstoreOutlined />,
    label: 'المنتجات',
  },
  {
    key: '/sales-invoice',
    icon: <FileTextOutlined />,
    label: 'فاتورة مبيعات',
  },
  {
    key: '/invoices',
    icon: <OrderedListOutlined />,
    label: 'قائمة الفواتير',
  },
  {
    key: '/settings',
    icon: <SettingOutlined />,
    label: 'الإعدادات',
  },
]

function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const navigation = useNavigation()

  // حالة تحميل الصفحة التالية أثناء التنقل (Lazy Loading)
  const isLoadingPage = navigation.state === 'loading'

  return (
    <Layout className="app-shell">
      <Sider
        className="app-sider"
        width={250}
        collapsedWidth={72}
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        trigger={null}
      >
        <div className="app-brand">
          <img src={logo} alt="شعار النظام" width={36} height={36} />
          {!collapsed && <span className="app-brand-name">نظام إدارة الفواتير</span>}
        </div>

        <Menu
          className="app-menu"
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={navItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout className="app-main">
        <Header className="app-header">
          <Button
            type="text"
            aria-label={collapsed ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية'}
            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
            onClick={() => setCollapsed(!collapsed)}
          />
          <span className="app-header-title">نظام إدارة الفواتير</span>
        <span className="app-demo-badge">بيانات تجريبية</span>
        </Header>

        <Content className="app-content">
          <div className="app-content-inner">
            {isLoadingPage ? <PageLoading /> : <Outlet />}
          </div>
        </Content>
      </Layout>
    </Layout>
  )
}

export default AppLayout
