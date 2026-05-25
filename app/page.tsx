// app/page.tsx
'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    AMap: any;
  }
}

const routePoints: [string, [number, number]][] = [
  ['阳泉', [113.5804, 37.857]],
  ['西安', [108.9398, 34.3416]],
  ['兰州', [103.8343, 36.0611]],
  ['青海湖', [100.1386, 36.7421]],
  ['茶卡盐湖', [99.0768, 36.7815]],
  ['大柴旦', [95.3646, 37.8531]],
  ['敦煌', [94.6619, 40.1421]],
  ['哈密', [93.5132, 42.8332]],
  ['乌鲁木齐', [87.6168, 43.8256]],
  ['赛里木湖', [81.2058, 44.6015]],
  ['伊宁', [81.3242, 43.9169]],
  ['昭苏', [81.1307, 43.1577]],
  ['夏塔', [80.7482, 42.9756]],
  ['特克斯', [81.84, 43.2142]],
  ['那拉提', [83.1805, 43.3147]],
  ['唐布拉', [83.0507, 43.6963]],
  ['巴音布鲁克', [84.1486, 43.0315]],
  ['库车', [82.963, 41.7179]],
  ['阿克苏', [80.2606, 41.1688]],
  ['喀什', [75.9898, 39.4704]],
  ['白沙湖', [75.1138, 38.4471]],
  ['吐鲁番', [89.1841, 42.9476]],
  ['张掖', [100.4498, 38.9259]],
  ['银川', [106.2309, 38.4872]],
  ['阳泉', [113.5804, 37.857]],
];

const AMAP_KEY = 'c8f1d3e8fb53da0667cf9f236de44428';

function loadAMapScript(): Promise<any> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined') {
      reject(new Error('Window is undefined'));
      return;
    }

    if (window.AMap) {
      resolve(window.AMap);
      return;
    }

    const existingScript = document.querySelector(
      'script[data-amap="true"]'
    ) as HTMLScriptElement | null;

    if (existingScript) {
      existingScript.addEventListener('load', () => {
        if (window.AMap) {
          resolve(window.AMap);
        } else {
          reject(new Error('AMap failed to initialize'));
        }
      });

      existingScript.addEventListener('error', () => {
        reject(new Error('Failed to load existing AMap script'));
      });

      return;
    }

    const script = document.createElement('script');

    script.src = `https://webapi.amap.com/maps?v=2.0&key=${AMAP_KEY}`;
    script.async = true;
    script.defer = true;
    script.setAttribute('data-amap', 'true');

    script.onload = () => {
      if (window.AMap) {
        resolve(window.AMap);
      } else {
        reject(new Error('AMap object not found after script load'));
      }
    };

    script.onerror = () => {
      reject(new Error('Failed to load AMap script'));
    };

    document.body.appendChild(script);
  });
}

export default function RoadtripMapPage() {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function initializeMap() {
      try {
        setLoading(true);
        setError(null);

        const AMap = await loadAMapScript();

        if (!mounted || !mapRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.destroy();
        }

        const map = new AMap.Map(mapRef.current, {
          viewMode: '3D',
          zoom: 5,
          center: [90, 40],
          mapStyle: 'amap://styles/darkblue',
          terrain: true,
        });

        mapInstanceRef.current = map;

        const path = routePoints.map((item) => item[1]);

        routePoints.forEach((item, index) => {
          const marker = new AMap.Marker({
            position: item[1],
            title: item[0],
            offset: new AMap.Pixel(-13, -30),
          });

          const label = new AMap.Text({
            text: `${index + 1}. ${item[0]}`,
            position: item[1],
            offset: new AMap.Pixel(0, -40),
            style: {
              backgroundColor: '#000',
              border: '1px solid #222',
              color: '#fff',
              padding: '6px 10px',
              borderRadius: '999px',
              fontSize: '12px',
            },
          });

          map.add(marker);
          map.add(label);
        });

        const polyline = new AMap.Polyline({
          path,
          strokeColor: '#00E5FF',
          strokeWeight: 6,
          strokeOpacity: 0.95,
          lineJoin: 'round',
          lineCap: 'round',
        });

        map.add(polyline);
        map.setFitView([polyline]);

        if (mounted) {
          setLoading(false);
        }
      } catch (err: any) {
        console.error(err);

        if (mounted) {
          setError(err.message || '地图初始化失败');
          setLoading(false);
        }
      }
    }

    initializeMap();

    return () => {
      mounted = false;

      if (mapInstanceRef.current) {
        mapInstanceRef.current.destroy();
      }
    };
  }, []);

  return (
    <main className="min-h-screen overflow-hidden bg-black text-white">
      <section className="relative flex h-[55vh] items-center justify-center border-b border-white/10">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 to-black" />

        <div className="relative z-10 max-w-5xl px-6 text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300 backdrop-blur">
            2026 西北公路旅行计划
          </div>

          <h1 className="text-6xl font-black leading-none tracking-tight md:text-8xl">
            青甘大环线
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 bg-clip-text text-transparent">
              + 新疆自驾地图
            </span>
          </h1>

          <p className="mx-auto mt-8 max-w-3xl text-lg leading-relaxed text-neutral-400 md:text-xl">
            从山西阳泉出发，穿越青海、甘肃、伊犁、独库公路与南疆，
            完成一场约 12000km 的史诗级西北公路旅行。
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 md:grid-cols-4">
        <StatCard title="总时长" value="30天" />
        <StatCard title="预计里程" value="12000km" />
        <StatCard title="最佳季节" value="6月" />
        <StatCard title="路线类型" value="环线" />
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="mb-8">
          <h2 className="text-4xl font-black tracking-tight">
            实时路线地图
          </h2>

          <p className="mt-3 text-lg text-neutral-400">
            基于高德地图 API 绘制完整自驾路线与节点。
          </p>
        </div>

        <div className="relative overflow-hidden rounded-[32px] border border-white/10 bg-neutral-950 shadow-2xl">
          {loading && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur">
              <div className="text-center">
                <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
                <p className="text-neutral-300">地图加载中...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/90 p-8 text-center">
              <div>
                <div className="mb-4 text-5xl">⚠️</div>
                <h3 className="mb-3 text-2xl font-bold">地图加载失败</h3>
                <p className="max-w-lg text-neutral-400">{error}</p>

                <div className="mt-6 rounded-2xl border border-yellow-500/20 bg-yellow-500/10 p-4 text-left text-sm text-yellow-200">
                  <p className="mb-2 font-semibold">请检查：</p>
                  <ul className="space-y-1 text-yellow-100/80">
                    <li>• 是否替换 YOUR_AMAP_KEY</li>
                    <li>• 高德 Web API Key 是否有效</li>
                    <li>• 当前域名是否已加入白名单</li>
                    <li>• 网络是否可访问 webapi.amap.com</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          <div ref={mapRef} className="h-[75vh] w-full" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          <RouteSection
            title="青甘大环线"
            color="from-sky-500 to-cyan-400"
            items={['青海湖', '茶卡盐湖', '大柴旦', '敦煌']}
          />

          <RouteSection
            title="北疆伊犁"
            color="from-emerald-500 to-lime-400"
            items={['赛里木湖', '伊宁', '昭苏', '夏塔', '那拉提']}
          />

          <RouteSection
            title="独库公路"
            color="from-orange-500 to-red-400"
            items={['乔尔玛', '巴音布鲁克', '库车大峡谷']}
          />

          <RouteSection
            title="南疆"
            color="from-violet-500 to-fuchsia-400"
            items={['阿克苏', '喀什古城', '白沙湖']}
          />
        </div>
      </section>
    </main>
  );
}

function StatCard({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 backdrop-blur">
      <div className="text-sm text-neutral-400">{title}</div>
      <div className="mt-3 text-4xl font-black tracking-tight">{value}</div>
    </div>
  );
}

function RouteSection({
  title,
  items,
  color,
}: {
  title: string;
  items: string[];
  color: string;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/[0.03] p-8 backdrop-blur">
      <div
        className={`mb-5 inline-flex rounded-full bg-gradient-to-r px-4 py-2 text-sm font-semibold text-black ${color}`}
      >
        {title}
      </div>

      <ul className="space-y-4 text-neutral-300">
        {items.map((item) => (
          <li key={item} className="flex items-center gap-3">
            <div className="h-2 w-2 rounded-full bg-cyan-400" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

// ============================================
// package.json
// ============================================

/*
{
  "name": "qinggan-xinjiang-roadtrip",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "14.2.5",
    "react": "18.3.1",
    "react-dom": "18.3.1"
  },
  "devDependencies": {
    "typescript": "5.5.4",
    "tailwindcss": "3.4.10",
    "postcss": "8.4.45",
    "autoprefixer": "10.4.20",
    "@types/react": "18.3.3",
    "@types/node": "22.5.4",
    "eslint": "8.57.0",
    "eslint-config-next": "14.2.5"
  }
}
*/

// ============================================
// 测试建议
// ============================================

/*
测试场景：

1. 未替换 Key
预期：显示地图加载失败提示

2. 正确 Key
预期：地图正常显示

3. React StrictMode
预期：不会重复创建地图实例

4. 页面卸载
预期：地图实例 destroy 正常执行

5. 网络失败
预期：显示错误 UI
*/
