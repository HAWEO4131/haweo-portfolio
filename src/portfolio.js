export const videoPath = (name) => `${import.meta.env.BASE_URL}assets/videos/optimized/${name}`;
export const posterPath = (name) => `${import.meta.env.BASE_URL}assets/posters/${name.replace(/\.mp4$/, '.webp')}`;
const screeningIds = new Set(['product_gub_glasses', 'porsche_render', 'tech_chip', 'naked_eye_terracotta', 'naked_eye_cube']);

export const projectFilters = [
  { id: 'all', label: '全部' },
  { id: 'product', label: '产品 / 科技' },
  { id: 'screen', label: '大屏 / 裸眼 3D' },
  { id: 'auto', label: '汽车 / 工业' },
  { id: 'aigc', label: 'AIGC' },
];

const sourceProjects = [
  {
    title: '综合作品快闪',
    type: 'Showreel',
    category: 'showreel',
    video: videoPath('hero_showreel.mp4'),
    summary: '车身反光、芯片线路、裸眼大屏与粒子浪，四组镜头组成这次的作品集短片。',
    value: '让客户在一分钟内理解整体风格、项目跨度和交付能力。',
    featured: true,
  },
  {
    title: '芯片科技产品动画',
    type: 'Tech Product',
    category: 'product',
    video: videoPath('tech_chip.mp4'),
    summary: '沿芯片的线路点亮光流，冷蓝逐渐转为暖金，画面聚焦在中央的处理器。',
    value: '适合发布会、官网首屏、产品解释和科技品牌提案。',
  },
  {
    title: 'GUB 骑行眼镜产品动画',
    type: 'Product Animation',
    category: 'product',
    video: videoPath('product_gub_glasses.mp4'),
    summary: '镜架在光里转动，镜片的轮廓和镀膜色彩随角度变化。',
    value: '适合电商、社媒短片、新品发布和招商展示。',
  },
  {
    title: '全球科技标题包装',
    type: 'Title Package',
    category: 'product',
    video: videoPath('global_tech_title_package.mp4'),
    summary: '以地球、轨道光效和空间推进构建科技感主标题，强调信息开场的仪式感与国际化气质。',
    value: '适合科技发布会、企业宣传片片头、展厅序章和品牌主视觉开场。',
  },
  {
    title: '户外智能灭蚊设备动画',
    type: 'Premium Outdoor Device',
    category: 'product',
    video: videoPath('outdoor_mosquito_killer.mp4'),
    summary: '以克制的产品镜头呈现户外灭蚊设备的结构轮廓、夜间使用场景和智能化功能质感。',
    value: '适合高端户外家电、庭院生活方式品牌、发布会视觉和电商旗舰页展示。',
  },
  {
    title: '高端多功能宠物舱动画',
    type: 'Smart Pet Living',
    category: 'product',
    video: videoPath('premium_pet_cabin.mp4'),
    summary: '以高端家居语境呈现智能宠物舱的产品形态、舒适空间和多功能集成体验。',
    value: '适合高净值宠物用户、智能家居品牌、旗舰店详情页和新品发布视觉。',
  },
  {
    title: '工业产品动画',
    type: 'Industrial',
    category: 'auto',
    video: videoPath('industrial_product.mp4'),
    summary: '强调结构关系、机械运动逻辑和工业产品的可靠质感。',
    value: '适合设备演示、技术说明、展会循环播放和 B 端销售材料。',
  },
  {
    title: 'AMG 发动机舱渲染',
    type: 'Automotive',
    category: 'auto',
    video: videoPath('amg_engine.mp4'),
    summary: '用细节镜头强化机械结构、金属质感和汽车性能氛围。',
    value: '适合汽车品牌视觉、局部功能展示和高质感短片片段。',
  },
  {
    title: 'Porsche 车身光影大片',
    type: 'Automotive',
    category: 'auto',
    video: videoPath('porsche_render.mp4'),
    summary: '以车身曲面反射、低调灯光层次和镜头推进，建立高端跑车的产品气质。',
    value: '适合汽车品牌视觉提案、广告分镜预演和产品氛围片。',
  },
  {
    title: 'Porsche 运动姿态视觉',
    type: 'Automotive',
    category: 'auto',
    video: videoPath('porsche_render_3.mp4'),
    summary: '通过稳定的汽车渲染调性、镜头组织和材质控制，强化速度感与机械精密感。',
    value: '适合补充汽车方向的风格证明、品牌短片片段和社媒视觉资产。',
  },
  {
    title: '裸眼 3D 魔方屏幕',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_cube.mp4'),
    summary: '围绕出屏错觉、节奏卡点和大屏观看距离设计视觉内容。',
    value: '适合商场大屏、展厅入口、活动现场和异形屏展示。',
  },
  {
    title: '裸眼 3D 兵马俑视觉',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_terracotta.mp4'),
    summary: '将文化主题、空间纵深和出屏节奏结合，形成适合户外大屏观看的沉浸画面。',
    value: '适合文旅地标屏、城市商业大屏和文化主题活动视觉。',
  },
  {
    title: '裸眼 3D 汽车大屏',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_auto_screen.mp4'),
    summary: '围绕汽车主体的运动轨迹、透视冲击和屏幕边界关系设计出屏效果。',
    value: '适合汽车发布、商圈巨幕广告和品牌快闪活动。',
  },
  {
    title: '兵马俑 IP 大屏视觉',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_ip_terracotta.mp4'),
    summary: '以 IP 化角色表达文化符号，在大屏尺度中兼顾识别度、趣味性和视觉记忆点。',
    value: '适合文旅 IP 宣传、城市公共屏和活动主视觉延展。',
  },
  {
    title: '科技空间裸眼 3D',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_tech_screen.mp4'),
    summary: '用冷静的科技材质、空间结构和镜头层次，构建面向商业大屏的未来感视觉。',
    value: '适合科技品牌、企业展厅入口屏和发布会现场视觉。',
  },
  {
    title: '唐风仕女裸眼 3D',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_tang_lady.mp4'),
    summary: '以东方人物、衣袂动态和空间透视营造柔和但有冲击力的出屏叙事。',
    value: '适合文旅商业街区、节庆大屏和城市文化传播项目。',
  },
  {
    title: '自然树景大屏视觉',
    type: 'Naked-eye 3D',
    category: 'screen',
    video: videoPath('naked_eye_tree_scene.mp4'),
    summary: '用自然生长感、空间层次和环境光影，让大屏内容从装饰背景变成沉浸场景。',
    value: '适合商业空间氛围屏、生态主题展项和公共艺术视觉。',
  },
  {
    title: '京东方超宽屏展厅视觉',
    type: 'Exhibition Visual',
    category: 'screen',
    video: videoPath('boe_exhibition_hall_2.mp4'),
    summary: '面向企业展厅超宽屏场景的沉浸式视觉内容，强化科技空间氛围与大屏节奏。',
    value: '适合展示展厅项目的系列化交付、屏幕适配和稳定落地能力。',
  },
  {
    title: '京东方展厅视觉',
    type: 'Exhibition Screen',
    category: 'screen',
    video: videoPath('boe_exhibition_hall.mp4'),
    summary: '京东方展厅项目中的超宽屏视觉内容，围绕空间沉浸感与现场播放节奏展开。',
    value: '视觉资产制作、镜头运动设计、屏幕比例适配与文件交付。',
  },
  {
    title: '展厅 VFX 素材',
    type: 'Exhibition Visual',
    category: 'screen',
    video: videoPath('exhibit_vfx.mp4'),
    summary: '用粒子、光效和运动节奏补充品牌空间的视觉层次。',
    value: '适合作为主视觉过场、开场包装或大屏背景。',
  },
  {
    title: '展厅抽象粒子 Logo',
    type: 'Exhibition Visual',
    category: 'screen',
    video: videoPath('exhibit_particle_logo.mp4'),
    summary: '把品牌识别和粒子动态结合，形成空间里的记忆点。',
    value: '适合品牌露出、展厅片头和活动视觉转场。',
  },
  {
    title: '展厅粒子万花筒',
    type: 'Exhibition Visual',
    category: 'screen',
    video: videoPath('exhibit_kaleidoscope.mp4'),
    summary: '偏抽象节奏与沉浸氛围的循环视觉内容。',
    value: '适合空间氛围、夜场屏幕和视觉背景。',
  },
  {
    title: '包装片头',
    type: 'Motion Package',
    category: 'screen',
    video: videoPath('package_opening.mp4'),
    summary: '面向栏目、活动或项目开场的动态图形包装。',
    value: '适合作为片头、品牌开场和项目视觉统一包装。',
  },
  {
    title: 'AIGC 越野车 V27',
    type: 'AIGC Motion',
    category: 'aigc',
    video: videoPath('aigc_offroad.mp4'),
    summary: '用 AI 快速验证汽车概念的环境、氛围和镜头语言。',
    value: '适合提案阶段快速出方向，降低前期试错成本。',
  },
  {
    title: 'AIGC 马自达概念车',
    type: 'AIGC Motion',
    category: 'aigc',
    video: videoPath('aigc_mazda.mp4'),
    summary: '以 AIGC 镜头探索汽车品牌调性和叙事节奏。',
    value: '适合概念预演、风格稿和客户沟通材料。',
  },
  {
    title: 'AIGC BMW 概念镜头',
    type: 'AIGC Motion',
    category: 'aigc',
    video: videoPath('aigc_bmw_concept.mp4'),
    summary: '用 AI 快速建立汽车概念画面的品牌气质、空间关系和镜头运动方向。',
    value: '适合汽车广告提案、概念短片预演和前期风格验证。',
  },
  {
    title: 'AIGC 糖果广告概念片',
    type: 'AIGC Motion',
    category: 'aigc',
    video: videoPath('aigc_office_transformation.mp4'),
    summary: '以日常办公场景切入，通过情绪反差、色彩转变和产品联想，快速搭建糖果广告片的创意方向。',
    value: '适合食品品牌广告提案、情绪化短片预演和社媒传播概念验证。',
  },
  {
    title: 'AIGC 文旅龙形开场',
    type: 'AIGC Motion',
    category: 'aigc',
    video: videoPath('aigc_dragon_water_intro.mp4'),
    summary: '以龙形意象、水幕冲击和地方文化符号建立强开场，强化文旅宣传片的记忆点与地域气质。',
    value: '适合城市文旅宣传、景区推广片头、节庆活动开场和地方形象视觉提案。',
  },
];

const displayTitles = {
  product_gub_glasses: 'GUB / 骑行眼镜',
  boe_exhibition_hall_2: '京东方 / 超宽屏视觉',
  porsche_render: 'Porsche / 车身光影',
  tech_chip: '微观 / 芯片科技',
  naked_eye_terracotta: '兵马俑 / 裸眼 3D',
  aigc_bmw_concept: 'BMW / 概念镜头',
  exhibit_particle_logo: '粒子 / 品牌演绎',
};

const caseNotes = {
  product_gub_glasses: '三维资产整理、材质灯光、镜头动画与成片输出。',
  boe_exhibition_hall_2: '企业展厅超宽屏视觉内容，围绕屏幕比例与空间节奏进行制作。',
  aigc_bmw_concept: 'AIGC 概念镜头与剪辑预演，用于探索汽车影像的视觉方向。',
};

export const projects = sourceProjects.map((project) => {
  const filename = project.video.split('/').pop();
  const id = filename.replace(/\.mp4$/, '');
  return {
    ...project,
    id,
    displayTitle: displayTitles[id] || project.title,
    poster: posterPath(filename),
    screeningVideo: screeningIds.has(id) ? `${import.meta.env.BASE_URL}assets/videos/screening/${filename}` : undefined,
    note: caseNotes[id],
  };
});

export const showreel = projects.find((project) => project.id === 'hero_showreel');
export const archiveProjects = projects.filter((project) => project.category !== 'showreel');

const selectedIds = [
  'product_gub_glasses',
  'boe_exhibition_hall_2',
  'porsche_render',
  'naked_eye_terracotta',
  'tech_chip',
  'aigc_bmw_concept',
  'exhibit_particle_logo',
];
export const selectedProjects = selectedIds.map((id) => projects.find((project) => project.id === id));

