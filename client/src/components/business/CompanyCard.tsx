import { Card, Avatar, Tag, Space, Typography } from 'antd';
import { ShopOutlined, EnvironmentOutlined, TeamOutlined } from '@ant-design/icons';
import type { Company } from '@/types';

const { Text, Title } = Typography;

interface CompanyCardProps {
  company: Company;
  onClick?: (id: string) => void;
  activeJobCount?: number;
}

export default function CompanyCard({ company, onClick, activeJobCount }: CompanyCardProps) {
  const isDisabled = company.status === 'DISABLED';

  return (
    <Card
      hoverable={!isDisabled}
      onClick={() => !isDisabled && onClick?.(company.id)}
      style={{
        width: '100%',
        borderRadius: 8,
        position: 'relative',
        opacity: isDisabled ? 0.5 : 1,
      }}
    >
      {isDisabled && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 1,
          }}
        />
      )}

      <Space direction="vertical" size="small" style={{ width: '100%' }}>
        <Space align="center">
          {company.logo ? (
            <Avatar src={company.logo} shape="square" size={48} />
          ) : (
            <Avatar icon={<ShopOutlined />} shape="square" size={48} />
          )}
          <div>
            <Title level={5} style={{ margin: 0 }}>
              {company.name}
            </Title>
            {isDisabled && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                已停用
              </Text>
            )}
          </div>
        </Space>

        <Space size="small" wrap>
          {company.industry && <Tag>{company.industry}</Tag>}
          {company.scale && (
            <Space size={2}>
              <TeamOutlined />
              <Text type="secondary" style={{ fontSize: 12 }}>
                {company.scale}
              </Text>
            </Space>
          )}
        </Space>

        <Space size={2}>
          <EnvironmentOutlined />
          <Text type="secondary" style={{ fontSize: 12 }}>
            {company.address}
          </Text>
        </Space>

        {activeJobCount !== undefined && activeJobCount > 0 && (
          <Text type="secondary" style={{ fontSize: 12 }}>
            在招职位: {activeJobCount}
          </Text>
        )}
      </Space>
    </Card>
  );
}
