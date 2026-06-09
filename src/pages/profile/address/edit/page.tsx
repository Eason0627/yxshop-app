import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import SubPageNavbar from '../../../../components/feature/SubPageNavbar';
import { userApi } from '../../../../api';

interface AddressForm {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}

const REGIONS: Record<string, Record<string, string[]>> = {
  北京市: { 北京市: ['东城区', '西城区', '朝阳区', '丰台区', '石景山区', '海淀区', '顺义区', '通州区', '大兴区', '房山区', '门头沟区', '昌平区', '平谷区', '密云区', '怀柔区', '延庆区'] },
  上海市: { 上海市: ['黄浦区', '徐汇区', '长宁区', '静安区', '普陀区', '虹口区', '杨浦区', '浦东新区', '闵行区', '宝山区', '嘉定区', '金山区', '松江区', '青浦区', '奉贤区', '崇明区'] },
  广东省: {
    广州市: ['天河区', '越秀区', '荔湾区', '海珠区', '白云区', '黄埔区', '番禺区', '花都区', '南沙区', '从化区', '增城区'],
    深圳市: ['福田区', '罗湖区', '南山区', '宝安区', '龙岗区', '盐田区', '龙华区', '坪山区', '光明区', '大鹏新区'],
    东莞市: ['莞城区', '南城区', '万江区', '石碣镇', '石龙镇', '茶山镇', '石排镇', '企石镇', '横沥镇', '桥头镇'],
    佛山市: ['禅城区', '南海区', '顺德区', '三水区', '高明区'],
  },
  浙江省: {
    杭州市: ['上城区', '拱墅区', '西湖区', '滨江区', '萧山区', '余杭区', '临平区', '钱塘区', '富阳区', '临安区', '桐庐县', '淳安县', '建德市'],
    宁波市: ['海曙区', '江北区', '北仑区', '镇海区', '鄞州区', '奉化区', '象山县', '宁海县', '余姚市', '慈溪市'],
    温州市: ['鹿城区', '龙湾区', '瓯海区', '洞头区', '永嘉县', '平阳县', '苍南县', '文成县', '泰顺县', '瑞安市', '乐清市', '龙港市'],
  },
  江苏省: {
    南京市: ['玄武区', '秦淮区', '建邺区', '鼓楼区', '浦口区', '栖霞区', '雨花台区', '江宁区', '六合区', '溧水区', '高淳区'],
    苏州市: ['姑苏区', '虎丘区', '吴中区', '相城区', '吴江区', '常熟市', '张家港市', '昆山市', '太仓市'],
    无锡市: ['梁溪区', '锡山区', '惠山区', '滨湖区', '新吴区', '江阴市', '宜兴市'],
  },
  四川省: {
    成都市: ['锦江区', '青羊区', '金牛区', '武侯区', '成华区', '龙泉驿区', '青白江区', '新都区', '温江区', '双流区', '郫都区', '新津区', '金堂县', '大邑县', '蒲江县', '都江堰市', '彭州市', '邛崃市', '崇州市', '简阳市'],
    绵阳市: ['涪城区', '游仙区', '安州区', '三台县', '盐亭县', '梓潼县', '北川县', '平武县', '江油市'],
  },
  湖北省: {
    武汉市: ['江岸区', '江汉区', '硚口区', '汉阳区', '武昌区', '青山区', '洪山区', '东西湖区', '汉南区', '蔡甸区', '江夏区', '黄陂区', '新洲区'],
  },
  湖南省: {
    长沙市: ['芙蓉区', '天心区', '岳麓区', '开福区', '雨花区', '望城区', '长沙县', '浏阳市', '宁乡市'],
  },
  陕西省: {
    西安市: ['新城区', '碑林区', '莲湖区', '灞桥区', '未央区', '雁塔区', '阎良区', '临潼区', '长安区', '高陵区', '鄠邑区', '蓝田县', '周至县'],
  },
};

const provinces = Object.keys(REGIONS);

export default function EditAddressPage() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const AMapRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [addressLoaded, setAddressLoaded] = useState(false);

  const [form, setForm] = useState<AddressForm>({
    name: '',
    phone: '',
    province: '广东省',
    city: '深圳市',
    district: '南山区',
    detail: '',
    isDefault: false,
  });

  const [searchKeyword, setSearchKeyword] = useState('');
  const [mapCenter, setMapCenter] = useState({ lng: 114.0579, lat: 22.5431 });
  const [showRegionPicker, setShowRegionPicker] = useState(false);
  const [pickerStep, setPickerStep] = useState<'province' | 'city' | 'district'>('province');
  const [tempProvince, setTempProvince] = useState(form.province);
  const [tempCity, setTempCity] = useState(form.city);
  const [errors, setErrors] = useState<Partial<AddressForm>>({});

  const cities = REGIONS[tempProvince] ? Object.keys(REGIONS[tempProvince]) : [];
  const districts = REGIONS[tempProvince]?.[tempCity] || [];

  // 加载地址数据
  useEffect(() => {
    if (!id) return;
    userApi.addresses()
      .then((addresses) => {
        const address = addresses.find((item) => String(item.addressId) === String(id));
      if (address) {
        setForm({
          name: address.receiverName,
          phone: address.phone,
          province: address.province || '',
          city: address.city || '',
          district: address.district || '',
          detail: address.detail || '',
          isDefault: Boolean(address.defaultAddress),
        });
        setTempProvince(address.province || '');
        setTempCity(address.city || '');
        setAddressLoaded(true);
      }
      })
      .catch(() => setAddressLoaded(false));
  }, [id]);

  // 初始化地图 - 按照官方文档 Hooks 方式
  useEffect(() => {
    let map: any = null;

    // 必须在 load 之前设置安全密钥
    const amapKey         = import.meta.env.VITE_AMAP_KEY         || '';
    const amapSecurityKey = import.meta.env.VITE_AMAP_SECURITY_KEY || '';

    if (amapSecurityKey) {
      window._AMapSecurityConfig = { securityJsCode: amapSecurityKey };
    }

    import('@amap/amap-jsapi-loader').then(({ default: AMapLoader }) => {
      AMapLoader.load({
        key: amapKey,
        version: '2.0',
        plugins: ['AMap.Geocoder', 'AMap.PlaceSearch', 'AMap.Geolocation'],
      })
        .then((AMap) => {
          AMapRef.current = AMap;

          map = new AMap.Map('edit-map-container', {
            zoom: 15,
            center: [mapCenter.lng, mapCenter.lat],
          });

          mapRef.current = map;

          const marker = new AMap.Marker({
            position: [mapCenter.lng, mapCenter.lat],
          });
          marker.setMap(map);
          markerRef.current = marker;

          map.on('click', (e: any) => {
            const { lng, lat } = e.lnglat;
            marker.setPosition([lng, lat]);
            reverseGeocodeWithAMap(AMap, lng, lat);
          });

          setMapLoaded(true);
        })
        .catch((e) => {
          console.error('地图加载失败:', e);
          setMapError(true);
        });
    });

    return () => {
      map?.destroy();
    };
  }, []);

  // 当地图加载完成且地址数据已加载时，进行地理编码定位
  useEffect(() => {
    if (!mapLoaded || !addressLoaded || !AMapRef.current || !mapRef.current || !markerRef.current) return;
    
    const fullAddress = `${form.province}${form.city}${form.district}${form.detail}`;
    if (form.detail.trim()) {
      geocodeAddress(AMapRef.current, fullAddress);
    }
  }, [mapLoaded, addressLoaded]);

  // 地理编码：根据地址获取坐标
  const geocodeAddress = (AMap: any, address: string) => {
    const geocoder = new AMap.Geocoder({ city: form.city });
    geocoder.getLocation(address, (status: string, result: any) => {
      if (status === 'complete' && result.geocodes && result.geocodes.length > 0) {
        const location = result.geocodes[0].location;
        const { lng, lat } = location;
        
        // 更新地图中心和标记点
        mapRef.current.setCenter([lng, lat]);
        markerRef.current.setPosition([lng, lat]);
        setMapCenter({ lng, lat });
      }
    });
  };

  const reverseGeocodeWithAMap = (AMap: any, lng: number, lat: number) => {
    const geocoder = new AMap.Geocoder({ radius: 500 });
    geocoder.getAddress([lng, lat], (status: string, result: any) => {
      if (status === 'complete' && result.regeocode) {
        const addr = result.regeocode.addressComponent;
        const formattedAddr = result.regeocode.formattedAddress;
        const prov = addr.province || '';
        const city = addr.city || addr.district || '';
        const dist = addr.district || '';
        const detail = formattedAddr.replace(prov, '').replace(city, '').replace(dist, '');
        setForm((prev) => ({ ...prev, province: prov, city, district: dist, detail }));
        setTempProvince(prov);
        setTempCity(city);
      }
    });
  };

  const reverseGeocode = (lng: number, lat: number) => {
    if (!AMapRef.current) return;
    reverseGeocodeWithAMap(AMapRef.current, lng, lat);
  };

  const handleSearch = () => {
    if (!searchKeyword.trim() || !AMapRef.current || !mapRef.current) return;

    const placeSearch = new AMapRef.current.PlaceSearch({ pageSize: 8, pageIndex: 1, city: form.city });
    placeSearch.search(searchKeyword, (status: string, result: any) => {
      if (status === 'complete' && result.poiList && result.poiList.pois.length > 0) {
        const poi = result.poiList.pois[0];
        const { lng, lat } = poi.location;
        
        mapRef.current.setCenter([lng, lat]);
        markerRef.current.setPosition([lng, lat]);
        setMapCenter({ lng, lat });
        
        setForm((prev) => ({
          ...prev,
          detail: poi.name + (poi.address ? ' ' + poi.address : ''),
        }));
        
        reverseGeocode(lng, lat);
      }
    });
  };

  const handleLocate = () => {
    if (!AMapRef.current || !mapRef.current) return;

    const geolocation = new AMapRef.current.Geolocation({
      enableHighAccuracy: true,
      timeout: 10000,
    });

    geolocation.getCurrentPosition((status: string, result: any) => {
      if (status === 'complete') {
        const { lng, lat } = result.position;
        mapRef.current.setCenter([lng, lat]);
        markerRef.current.setPosition([lng, lat]);
        setMapCenter({ lng, lat });
        reverseGeocode(lng, lat);
      }
    });
  };

  const validate = () => {
    const newErrors: Partial<AddressForm> = {};
    if (!form.name.trim()) newErrors.name = '请输入收货人姓名';
    if (!form.phone.trim()) newErrors.phone = '请输入手机号';
    else if (!/^1[3-9]\d{9}$/.test(form.phone)) newErrors.phone = '请输入正确的手机号';
    if (!form.detail.trim()) newErrors.detail = '请输入详细地址';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    if (!id) return;
    await userApi.updateAddress(id, {
      receiverName: form.name,
      phone: form.phone,
      province: form.province,
      city: form.city,
      district: form.district,
      detail: form.detail,
      fullAddress: `${form.province}${form.city}${form.district}${form.detail}`,
      longitude: mapCenter.lng,
      latitude: mapCenter.lat,
      defaultAddress: form.isDefault,
    });
    showToast('地址修改成功');
    setTimeout(() => navigate(-1), 800);
  };

  const showToast = (msg: string) => {
    const el = document.createElement('div');
    el.className = 'fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-800/90 text-white px-6 py-3 rounded-xl text-sm z-[200]';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1800);
  };

  const openRegionPicker = () => {
    setTempProvince(form.province);
    setTempCity(form.city);
    setPickerStep('province');
    setShowRegionPicker(true);
  };

  return (
    <div
      className="min-h-screen bg-gray-50 relative"
      style={{ paddingBottom: 'calc(112px + env(safe-area-inset-bottom, 0px))' }}
    >
      <SubPageNavbar title="编辑收货地址" />

      <div className="pt-14">
        {/* 地图区域 */}
        <div className="relative bg-white mb-2">
          {/* 搜索框 */}
          <div className="px-4 pt-3 pb-2 relative z-10">
            <div className="flex items-center gap-2 bg-gray-100 rounded-xl px-3 h-10">
              <i className="ri-search-line text-gray-400 text-base"></i>
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="搜索地址、小区、写字楼..."
                className="flex-1 bg-transparent text-sm text-gray-800 placeholder-gray-400 outline-none border-none"
              />
              {searchKeyword && (
                <button onClick={() => setSearchKeyword('')}>
                  <i className="ri-close-circle-fill text-gray-400 text-base"></i>
                </button>
              )}
              <button onClick={handleSearch} className="text-xs text-orange-500 font-medium ml-1">搜索</button>
            </div>
          </div>

          {/* 地图容器 - 使用唯一 id */}
          <div className="relative mx-4 mb-3 rounded-2xl overflow-hidden" style={{ height: 200 }}>
            <div id="edit-map-container" className="w-full h-full"></div>

            {!mapLoaded && !mapError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="text-center">
                  <i className="ri-loader-4-line text-2xl text-orange-500 animate-spin"></i>
                  <p className="text-xs text-gray-500 mt-2">地图加载中...</p>
                </div>
              </div>
            )}

            {mapError && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                <div className="text-center">
                  <i className="ri-map-2-line text-2xl text-gray-400"></i>
                  <p className="text-xs text-gray-500 mt-2">地图加载失败</p>
                </div>
              </div>
            )}

            {mapLoaded && (
              <button
                onClick={handleLocate}
                className="absolute bottom-3 right-3 w-9 h-9 bg-white rounded-full shadow-md flex items-center justify-center z-10"
              >
                <i className="ri-focus-3-line text-orange-500 text-base"></i>
              </button>
            )}

            <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm rounded-lg px-2.5 py-1.5 shadow-sm z-10">
              <p className="text-xs text-gray-600">点击地图选择位置</p>
            </div>
          </div>
        </div>

        {/* 表单区域 */}
        <div className="bg-white mb-2 px-4">
          {/* 收货人 */}
          <div className="flex items-center h-14 border-b border-gray-50">
            <span className="text-sm text-gray-600 w-20 flex-shrink-0">收货人</span>
            <input
              type="text"
              value={form.name}
              onChange={(e) => {
                setForm((p) => ({ ...p, name: e.target.value }));
                setErrors((p) => ({ ...p, name: '' }));
              }}
              placeholder="请输入收货人姓名"
              className="flex-1 text-sm text-gray-800 placeholder-gray-400 outline-none border-none bg-transparent"
            />
          </div>
          {errors.name && <p className="text-xs text-red-500 pb-1 pl-20">{errors.name}</p>}

          {/* 手机号 */}
          <div className="flex items-center h-14 border-b border-gray-50">
            <span className="text-sm text-gray-600 w-20 flex-shrink-0">手机号码</span>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => {
                setForm((p) => ({ ...p, phone: e.target.value }));
                setErrors((p) => ({ ...p, phone: '' }));
              }}
              placeholder="请输入手机号"
              maxLength={11}
              className="flex-1 text-sm text-gray-800 placeholder-gray-400 outline-none border-none bg-transparent"
            />
          </div>
          {errors.phone && <p className="text-xs text-red-500 pb-1 pl-20">{errors.phone}</p>}

          {/* 省市区 */}
          <button onClick={openRegionPicker} className="flex items-center w-full h-14 border-b border-gray-50">
            <span className="text-sm text-gray-600 w-20 flex-shrink-0 text-left">所在地区</span>
            <span className={`flex-1 text-sm text-left ${form.province ? 'text-gray-800' : 'text-gray-400'}`}>
              {form.province ? `${form.province} ${form.city} ${form.district}` : '请选择省市区'}
            </span>
            <i className="ri-arrow-right-s-line text-gray-400 text-lg"></i>
          </button>

          {/* 详细地址 */}
          <div className="flex items-start py-3">
            <span className="text-sm text-gray-600 w-20 flex-shrink-0 pt-1">详细地址</span>
            <textarea
              value={form.detail}
              onChange={(e) => {
                setForm((p) => ({ ...p, detail: e.target.value }));
                setErrors((p) => ({ ...p, detail: '' }));
              }}
              placeholder="街道、楼牌号、门牌号等"
              rows={3}
              className="flex-1 text-sm text-gray-800 placeholder-gray-400 outline-none border-none bg-transparent resize-none"
            />
          </div>
          {errors.detail && <p className="text-xs text-red-500 pb-1 pl-20">{errors.detail}</p>}
        </div>

        {/* 设为默认 */}
        <div className="bg-white px-4 py-4 mb-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-800 font-medium">设为默认地址</p>
              <p className="text-xs text-gray-500 mt-0.5">每次下单将优先使用默认地址</p>
            </div>
            <button
              onClick={() => setForm((p) => ({ ...p, isDefault: !p.isDefault }))}
              className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                form.isDefault ? 'bg-orange-500' : 'bg-gray-200'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                  form.isDefault ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              ></span>
            </button>
          </div>
        </div>
      </div>

      {/* 底部保存按钮 */}
      <div
        className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4 z-10"
        style={{ paddingBottom: 'calc(16px + env(safe-area-inset-bottom, 0px))' }}
      >
        <button
          onClick={handleSave}
          className="w-full h-12 rounded-full bg-orange-500 text-white font-medium text-sm active:scale-95 transition-transform"
        >
          保存修改
        </button>
      </div>

      {/* 省市区选择器弹窗 */}
      {showRegionPicker && (
        <div className="fixed inset-0 bg-black/50 z-50" onClick={() => setShowRegionPicker(false)}>
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl"
            style={{ maxHeight: '60vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-4 border-b border-gray-100">
              <button onClick={() => setShowRegionPicker(false)} className="text-sm text-gray-500">
                取消
              </button>
              <h3 className="text-base font-medium text-gray-800">选择地区</h3>
              <button
                onClick={() => {
                  setForm((p) => ({
                    ...p,
                    province: tempProvince,
                    city: tempCity,
                    district: districts[0] || '',
                  }));
                  setShowRegionPicker(false);
                }}
                className="text-sm text-orange-500 font-medium"
              >
                确定
              </button>
            </div>

            <div className="flex border-b border-gray-100">
              {(['province', 'city', 'district'] as const).map((step, idx) => {
                const labels = ['省份', '城市', '区县'];
                const values = [tempProvince, tempCity, form.district];
                const isActive = pickerStep === step;
                const isReachable = idx === 0 || (idx === 1 && tempProvince) || (idx === 2 && tempCity);
                return (
                  <button
                    key={step}
                    onClick={() => isReachable && setPickerStep(step)}
                    className={`flex-1 py-3 text-sm font-medium border-b-2 transition-colors ${
                      isActive ? 'border-orange-500 text-orange-500' : 'border-transparent text-gray-500'
                    }`}
                  >
                    {values[idx] || labels[idx]}
                  </button>
                );
              })}
            </div>

            <div className="overflow-y-auto" style={{ maxHeight: 'calc(60vh - 120px)' }}>
              {pickerStep === 'province' &&
                provinces.map((prov) => (
                  <button
                    key={prov}
                    onClick={() => {
                      setTempProvince(prov);
                      const firstCity = Object.keys(REGIONS[prov])[0];
                      setTempCity(firstCity);
                      setPickerStep('city');
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 border-b border-gray-50 ${
                      tempProvince === prov ? 'text-orange-500' : 'text-gray-800'
                    }`}
                  >
                    <span className="text-sm">{prov}</span>
                    {tempProvince === prov && <i className="ri-check-line text-orange-500"></i>}
                  </button>
                ))}

              {pickerStep === 'city' &&
                cities.map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      setTempCity(city);
                      setPickerStep('district');
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 border-b border-gray-50 ${
                      tempCity === city ? 'text-orange-500' : 'text-gray-800'
                    }`}
                  >
                    <span className="text-sm">{city}</span>
                    {tempCity === city && <i className="ri-check-line text-orange-500"></i>}
                  </button>
                ))}

              {pickerStep === 'district' &&
                districts.map((dist) => (
                  <button
                    key={dist}
                    onClick={() => {
                      setForm((p) => ({ ...p, province: tempProvince, city: tempCity, district: dist }));
                      setShowRegionPicker(false);
                    }}
                    className={`w-full flex items-center justify-between px-4 py-3.5 border-b border-gray-50 ${
                      form.district === dist ? 'text-orange-500' : 'text-gray-800'
                    }`}
                  >
                    <span className="text-sm">{dist}</span>
                    {form.district === dist && <i className="ri-check-line text-orange-500"></i>}
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
