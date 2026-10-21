export const profiles = {
        product: {
          name: "三维产品动画",
          tone: ["基础产品动画", "商业产品动画标准档", "高质感产品广告档"],
          complexityGuide: [
            "轻量：简单产品外观展示、基础材质灯光、常规镜头运镜，以渲染质感和产品轮廓为主。",
            "标准：在产品展示基础上结合粒子、光效、VFX 转场、科技线框或能量特效，提升传播冲击力。",
            "高复杂：结合角色类动画、大场景、复杂叙事镜头、汽车级环境、多个资产联动或高规格合成。",
          ],
          unit: [
            [300, 900],
            [1000, 1800],
            [1500, 3000],
          ],
          floor: [7000, 18000, 60000],
          cycle: ["2-4 周", "2-5 周", "4-8 周"],
          use: "发布会 / 官网 / 电商",
          note:
            "如已具备产品模型、脚本方向和视觉参考，预算通常更容易控制；如需重新建模、复杂材质、汽车级渲染或多规格版本输出，费用会根据制作量进一步确认。",
        },
        stage: {
          name: "展厅舞美动画",
          tone: ["循环大屏视觉", "展厅 / 发布会标准档", "裸眼 3D / 沉浸空间档"],
          complexityGuide: [
            "轻量：简单舞美背景、循环视觉、LOGO 演绎、节奏卡点或单一主视觉延展。",
            "标准：加入粒子、光束、VFX、空间穿梭、屏幕层次和舞台节奏设计，适合发布会或活动主屏。",
            "高复杂：结合角色、大场景、裸眼 3D 出屏、异形屏适配、沉浸空间、多屏联动或现场测试。",
          ],
          unit: [
            [1000, 2200],
            [1800, 3500],
            [3000, 5000],
          ],
          floor: [18000, 60000, 100000],
          cycle: ["2-6 周", "4-8 周", "6-10 周"],
          use: "展厅 / 舞美 / 异形屏",
          note:
            "展厅和舞美项目需重点确认屏幕比例、分辨率、现场测试、播放系统和是否包含裸眼 3D 视差设计。",
        },
        aigc: {
          name: "AIGC 动画",
          tone: ["概念预演", "商业提案短片", "AIGC + 三维包装"],
          billing: "minute",
          complexityGuide: [
            "轻量：单一概念镜头、风格探索、简单分镜预演，适合项目早期方向确认。",
            "标准：多镜头广告感短片，包含节奏剪辑、基础调色、镜头筛选和一定的一致性控制。",
            "高复杂：产品、角色、车辆或品牌元素需保持一致，并结合修帧、合成、三维包装或精细调色。",
          ],
          unit: [
            [4000, 6000],
            [5000, 9000],
            [9000, 15000],
          ],
          floor: [2000, 2500, 4500],
          cycle: ["3-10 天", "1-3 周", "2-5 周"],
          use: "概念提案 / 广告分镜 / 短片",
          note:
            "AIGC 动画按分钟计费：不满半分钟按半分钟计算，超过半分钟不满一分钟按一分钟计算；超过一分钟后按向上取整分钟计算。角色、产品、车身或品牌元素一致性越强，越需要修帧、合成和调色介入。",
        },
      };

export const complexityNames = ["轻量", "标准", "高复杂"];

export function estimateQuote(category, duration, complexity) {
  const profile = profiles[category];
  if (!profile || !Number.isFinite(duration) || duration < 10 || duration > 90 || ![1, 2, 3].includes(complexity)) {
    throw new RangeError("Invalid quotation input");
  }
  const index = complexity - 1;
  const [lowUnit, highUnit] = profile.unit[index];
  const floor = profile.floor[index];
  const quantity = profile.billing === "minute" ? (duration <= 30 ? 0.5 : Math.ceil(duration / 60)) : duration;
  return { low: Math.max(floor, lowUnit * quantity), high: Math.max(floor * 1.35, highUnit * quantity), lowUnit, highUnit, quantity, profile, index };
}

