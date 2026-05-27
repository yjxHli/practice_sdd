import { useState, useEffect, useCallback } from 'react';
import { Input, Row, Col, Pagination, Spin, Empty, Typography, Alert } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { companiesApi } from '@/services/companies';
import CompanyCard from '@/components/business/CompanyCard';
import type { Company } from '@/types';

const { Title } = Typography;

export default function CompaniesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);

  const page = Number(searchParams.get('page')) || 1;
  const search = searchParams.get('search') || '';

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await companiesApi.getList({ page, pageSize: 12, search: search || undefined });
      setCompanies(res.data.items);
      setTotal(res.data.total);
    } catch {
      setError('加载企业列表失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleSearch = (value: string) => {
    setSearchParams({ search: value, page: '1' });
  };

  const handlePageChange = (newPage: number) => {
    setSearchParams({ search, page: String(newPage) });
  };

  return (
    <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
      <div
        style={{
          marginBottom: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          企业列表
        </Title>
        <Input.Search
          placeholder="搜索企业名称"
          allowClear
          defaultValue={search}
          onSearch={handleSearch}
          prefix={<SearchOutlined />}
          style={{ width: 320 }}
        />
      </div>

      {error && (
        <Alert
          message={error}
          type="error"
          showIcon
          closable
          style={{ marginBottom: 16 }}
          onClose={() => setError(null)}
        />
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 80 }}>
          <Spin size="large" />
        </div>
      ) : companies.length === 0 ? (
        <div style={{ padding: 80 }}>
          <Empty description={search ? `未找到包含"${search}"的企业` : '暂无企业'} />
        </div>
      ) : (
        <>
          <Row gutter={[16, 16]}>
            {companies.map((company) => (
              <Col key={company.id} xs={24} sm={12} lg={8} xl={6}>
                <CompanyCard
                  company={company}
                  onClick={() => navigate(`/companies/${company.id}`)}
                />
              </Col>
            ))}
          </Row>
          {total > 12 && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <Pagination
                current={page}
                total={total}
                pageSize={12}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
