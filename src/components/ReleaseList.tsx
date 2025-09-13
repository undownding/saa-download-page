'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { fetchReleaseConfig, getReleaseConfig, Release } from '@/lib/config';

export default function ReleaseList() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadReleases = async () => {
      try {
        setLoading(true);
        // 尝试获取缓存的配置
        let config = getReleaseConfig();

        // 如果没有缓存，则从远程获取
        if (!config) {
          config = await fetchReleaseConfig();
        }

        if (config) {
          setReleases(config.releases);
        } else {
          setError('无法加载发布配置');
        }
      } catch (err) {
        setError('加载发布列表时出错');
        console.error('Error loading releases:', err);
      } finally {
        setLoading(false);
      }
    };

    loadReleases();
  }, []);

  const getDownloadUrl = (s3Key: string): string => {
    const s3Host = process.env.NEXT_PUBLIC_S3_HOST || 'https://saa-dl.undownding.dev';
    return s3Host ? `${s3Host}/${s3Key}` : s3Key;
  };

  const formatDate = (date: Date): string => {
    return new Date(date).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8 text-gray-900 dark:text-gray-100">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100"></div>
        <span className="ml-2">加载中...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <div className="text-red-600 dark:text-red-400">{error}</div>
      </div>
    );
  }

  if (releases.length === 0) {
    return (
      <div className="text-center py-8">
        <div className="text-gray-600 dark:text-gray-400">暂无发布版本</div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 px-4 sm:px-6 lg:px-8">
      {/* Header with logo and title */}
      <div className="text-center py-8 border-b border-gray-200 dark:border-gray-700">
        <div className="flex justify-center mb-6">
          <Image
            src="/logo.png"
            alt="尘白禁区自动化助手"
            width={80}
            height={80}
            className="h-24 w-24 sm:h-48 sm:w-48"
          />
        </div>
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          尘白禁区自动化助手
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400">版本发布</p>
      </div>

      {/* Release list */}
      <div className="space-y-6">
        {releases.map((release, index) => (
          <div
            key={release.tag_name}
            className="relative border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800 overflow-hidden"
          >
            {/* Release header */}
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center space-x-4">
                  {/* Version badge */}
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 border border-green-200 dark:border-green-800">
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    {release.tag_name}
                  </span>
                  {index === 0 && (
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                      Latest
                    </span>
                  )}
                </div>
                <div className="mt-2 sm:mt-0 text-sm text-gray-500 dark:text-gray-400">
                  {formatDate(release.published_at)}
                </div>
              </div>
            </div>

            {/* Release content */}
            <div className="px-6 py-6">
              <div className="mb-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
                  {release.name}
                </h2>
                <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center space-x-4">
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    发布于 {formatDate(release.published_at)}
                  </span>
                  <span className="flex items-center">
                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    上传于 {formatDate(release.upload_time)}
                  </span>
                </div>
              </div>

              {release.body && (
                <div className="mb-6">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-3 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    更新说明
                  </h3>
                  <div className="prose prose-sm max-w-none text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg border border-gray-200 dark:border-gray-700 prose-headings:text-gray-900 dark:prose-headings:text-gray-100 prose-p:text-gray-700 dark:prose-p:text-gray-300 prose-strong:text-gray-900 dark:prose-strong:text-gray-100 prose-code:text-gray-800 dark:prose-code:text-gray-200 prose-pre:bg-gray-100 dark:prose-pre:bg-gray-800 prose-a:text-blue-600 dark:prose-a:text-blue-400">
                    <ReactMarkdown 
                      remarkPlugins={[remarkGfm]}
                      components={{
                        // 自定义样式以适应深色模式
                        h1: ({node, ...props}) => <h1 className="text-gray-900 dark:text-gray-100" {...props} />,
                        h2: ({node, ...props}) => <h2 className="text-gray-900 dark:text-gray-100" {...props} />,
                        h3: ({node, ...props}) => <h3 className="text-gray-900 dark:text-gray-100" {...props} />,
                        h4: ({node, ...props}) => <h4 className="text-gray-900 dark:text-gray-100" {...props} />,
                        h5: ({node, ...props}) => <h5 className="text-gray-900 dark:text-gray-100" {...props} />,
                        h6: ({node, ...props}) => <h6 className="text-gray-900 dark:text-gray-100" {...props} />,
                        p: ({node, ...props}) => <p className="text-gray-700 dark:text-gray-300" {...props} />,
                        strong: ({node, ...props}) => <strong className="text-gray-900 dark:text-gray-100 font-semibold" {...props} />,
                        code: ({node, ...props}) => <code className="bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 px-1 py-0.5 rounded text-sm" {...props} />,
                        pre: ({node, ...props}) => <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded-md overflow-x-auto" {...props} />,
                        a: ({node, ...props}) => <a className="text-blue-600 dark:text-blue-400 hover:underline" {...props} />,
                        ul: ({node, ...props}) => <ul className="text-gray-700 dark:text-gray-300" {...props} />,
                        ol: ({node, ...props}) => <ol className="text-gray-700 dark:text-gray-300" {...props} />,
                        li: ({node, ...props}) => <li className="text-gray-700 dark:text-gray-300" {...props} />,
                        blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-gray-300 dark:border-gray-600 pl-4 text-gray-600 dark:text-gray-400 italic" {...props} />,
                      }}
                    >
                      {release.body}
                    </ReactMarkdown>
                  </div>
                </div>
              )}

              {release.s3_keys.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    资源文件
                    <span className="ml-2 text-sm font-normal text-gray-500 dark:text-gray-400">
                      ({release.s3_keys.length} 个文件)
                    </span>
                  </h3>
                  <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    {release.s3_keys.map((s3Key, keyIndex) => {
                      const fileName = s3Key.split('/').pop() || s3Key;
                      const downloadUrl = getDownloadUrl(s3Key);

                      return (
                        <div
                          key={keyIndex}
                          className={`${
                            keyIndex !== 0 ? 'border-t border-gray-200 dark:border-gray-700' : ''
                          }`}
                        >
                          <a
                            href={downloadUrl}
                            className="flex items-center justify-between p-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <div className="flex items-center flex-1 min-w-0">
                              <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center mr-3">
                                <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                  {fileName}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  点击下载
                                </p>
                              </div>
                            </div>
                            <div className="flex-shrink-0 ml-4">
                              <svg
                                className="w-5 h-5 text-gray-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </div>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
