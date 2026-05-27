import type { MessageInstance } from 'antd/es/message/interface';

let instance: MessageInstance | null = null;

export function setMessageInstance(msg: MessageInstance) {
  instance = msg;
}

function getMsg(): MessageInstance {
  if (!instance) {
    throw new Error('Message instance not initialized. Ensure <AppProvider> is mounted.');
  }
  return instance;
}

export const message = {
  success: (content: string, duration?: number) => getMsg().success(content, duration),
  error: (content: string, duration?: number) => getMsg().error(content, duration),
  info: (content: string, duration?: number) => getMsg().info(content, duration),
  warning: (content: string, duration?: number) => getMsg().warning(content, duration),
  loading: (content: string, duration?: number) => getMsg().loading(content, duration),
  destroy: () => getMsg().destroy(),
};
