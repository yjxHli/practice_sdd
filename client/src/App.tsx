import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { theme } from './theme';
import { RouterProvider } from 'react-router-dom';
import { router } from './router';
import { setMessageInstance } from './utils/message';

function MessageInitializer() {
  const { message } = AntApp.useApp();
  React.useEffect(() => { setMessageInstance(message); }, [message]);
  return null;
}

import React from 'react';

export default function App() {
  return (
    <ConfigProvider theme={theme} locale={zhCN}>
      <AntApp>
        <MessageInitializer />
        <RouterProvider router={router} />
      </AntApp>
    </ConfigProvider>
  );
}
