import { AppstoreOutlined } from '@ant-design/icons';
import { Layout, Menu } from 'antd';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';

import { Application } from '../api/apiDataTypes';
import { visuallyHidden } from '../compat/antd-mui';
import { AntdRoot } from '../compat/antd-mui';
import CssBaseline from '../compat/antd-mui/CssBaseline';
import Link from '../compat/antd-mui/Link';
import ThemeProviderNexti18n from '../i18n/ThemeProviderNexti18n';
import themes, { getThemeName, usePrefersColorScheme } from '../lib/themes';
import { applicationsStore } from '../stores/Stores';
import AuthGuard from './AuthGuard';
import Footer from './Footer';
import Header from './Header';
import ApplicationLayout from './layouts/ApplicationLayout';
import AuthErrorLayout from './layouts/AuthErrorLayout';
import GroupLayout from './layouts/GroupLayout';
import InstanceLayout from './layouts/InstanceLayout';
import InstanceListLayout from './layouts/InstanceListLayout';
import MainLayout from './layouts/MainLayout';
import PageNotFoundLayout from './layouts/PageNotFoundLayout';
import LoadingPage from './LoadingPage';

const { Content, Sider } = Layout;

function SkipLink() {
  return (
    <Link href="#main" style={visuallyHidden()} underline="hover">
      跳转到主要内容
    </Link>
  );
}

function ProMenu() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [applications, setApplications] = React.useState<Application[]>(
    applicationsStore().getCachedApplications() || []
  );
  const [collapsed, setCollapsed] = React.useState(false);
  const [openKeys, setOpenKeys] = React.useState<string[]>([]);

  React.useEffect(() => {
    function onChange() {
      const apps = applicationsStore().getCachedApplications() || [];
      setApplications(apps);
      setOpenKeys(apps.map(app => `/apps/${app.id}`));
    }

    applicationsStore().addChangeListener(onChange);
    applicationsStore().getApplications();
    return () => {
      applicationsStore().removeChangeListener(onChange);
    };
  }, []);

  const groupMatch = location.pathname.match(/^\/apps\/([^/]+)\/groups\/([^/]+)(?:\/|$)/);
  const selectedKey =
    location.pathname === '/apps'
      ? '/'
      : groupMatch
        ? `/apps/${groupMatch[1]}/groups/${groupMatch[2]}`
        : location.pathname;
  const selectedKeys = [selectedKey];
  const menuItems: any[] = [
    {
      key: '/',
      icon: <AppstoreOutlined />,
      label: t('layouts|applications'),
    },
    ...applications.map(app => ({
      key: `/apps/${app.id}`,
      label: app.name,
      children: (app.groups || []).map(group => ({
        key: `/apps/${app.id}/groups/${group.id}`,
        label: group.name,
      })),
    })),
  ];

  return (
    <Sider
      breakpoint="lg"
      collapsed={collapsed}
      collapsible
      onCollapse={setCollapsed}
      theme="light"
      width={224}
      className="pro-sider"
    >
      <Menu
        inlineCollapsed={collapsed}
        items={menuItems}
        mode="inline"
        openKeys={openKeys}
        selectedKeys={selectedKeys}
        onOpenChange={keys => setOpenKeys(keys as string[])}
        onClick={({ key }) => {
          if (key !== location.pathname) {
            navigate(key);
          }
        }}
      />
    </Sider>
  );
}

export default function Main() {
  // let themeName = useTypedSelector(state => state.ui.theme.name);
  usePrefersColorScheme();

  const themeName = getThemeName() || 'light';

  return (
    <AntdRoot>
      <ThemeProviderNexti18n theme={themes[themeName]}>
        <CssBaseline />
        <style>{`
          .pro-shell {
            min-height: 100vh;
          }

          .pro-header {
            position: sticky;
            top: 0;
            z-index: 20;
            height: 56px;
            padding: 0 16px;
            box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
          }

          .pro-sider {
            background: #fff;
            border-right: 1px solid rgba(5, 5, 5, 0.06);
          }

          .pro-sider .ant-layout-sider-children {
            overflow-y: auto;
            padding: 8px 0 16px;
          }

          .pro-sider .ant-menu-item-selected,
          .pro-sider .ant-menu-submenu-selected > .ant-menu-submenu-title {
            color: #0958d9;
          }

          .pro-sider .ant-layout-sider-trigger {
            background: #fff;
            border-top: 1px solid rgba(5, 5, 5, 0.06);
            color: rgba(0, 0, 0, 0.65);
          }

          .pro-content {
            background: #f0f2f5;
          }

          .pro-page {
            max-width: 1440px;
            margin: 0 auto;
            padding: 24px 16px 32px;
          }

          .pro-content .ant-card {
            border: 1px solid rgba(5, 5, 5, 0.06);
            border-radius: 8px;
            box-shadow: none;
          }

          @media (min-width: 768px) {
            .pro-page {
              padding: 24px 24px 40px;
            }
          }
        `}</style>
        <SkipLink />
        <div className="pro-shell">
          <Header />
          <Layout>
            <ProMenu />
            <Content className="pro-content">
              <div className="pro-page" id="main">
                <Routes>
                  <Route path="/404" element={<PageNotFoundLayout />} />
                  <Route path="/auth/error" element={<AuthErrorLayout />} />
                  <Route
                    element={
                      <AuthGuard>
                        <Outlet />
                      </AuthGuard>
                    }
                  >
                    <Route path="/" element={<MainLayout />} />
                    <Route path="/apps" element={<MainLayout />} />
                    <Route path="/apps/:appID" element={<ApplicationLayout />} />
                    <Route path="/apps/:appID/groups/:groupID" element={<GroupLayout />} />
                    <Route
                      path="/apps/:appID/groups/:groupID/instances"
                      element={<InstanceListLayout />}
                    />
                    <Route
                      path="/apps/:appID/groups/:groupID/instances/:instanceID"
                      element={<InstanceLayout />}
                    />
                    <Route path="/auth/callback" element={<LoadingPage />} />
                  </Route>
                  <Route path="*" element={<PageNotFoundLayout />} />
                </Routes>
                <Footer />
              </div>
            </Content>
          </Layout>
        </div>
      </ThemeProviderNexti18n>
    </AntdRoot>
  );
}
