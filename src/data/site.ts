export const SITE = {
  name: 'Bluecraft',
  fullTitle: 'Bluecraft Server | 公益 Minecraft 模组与插件生存服务器',
  description: 'Bluecraft 是一个纯自有物理机搭建、运营两年多的公益 Minecraft 服务器，涵盖高版本轻插件与丰富工业/冒险模组玩法。',
  author: 'Bluecraft 管理组',
  foundedAt: '2024-08-25T00:00:00+08:00',
  icp: {
    text: '萌ICP备20255023号',
    url: 'https://icp.gov.moe/?keyword=20255023',
  },
  developers: ['Asumi', 'KFACBT', 'Layaot'],
  server: {
    host: 'ddns.hayaseyuuka.top',
    port: 52228,
    address: 'ddns.hayaseyuuka.top:52228',
    statusPageUrl: 'https://mcsrvstat.us/server/ddns.hayaseyuuka.top:52228',
  },
  links: {
    qqGroup: 'https://qm.qq.com/q/BLdfQdDAl4',
    qqGroupAlt: 'https://qm.qq.com/cgi-bin/qm/qr?k=Bj137bEZihI3Bt1LpopIG0ZwvwWbBA7r&jump_from=webapi&authKey=tRbFjScgGBaj5GoFt5/I0Z4fhw885oAq8GPoQ6+ZhnNnXb1i5QRmc5Cg6cZ0mTXo',
    qqGroupNumber: '555822991',
    bilibili: 'https://space.bilibili.com/650960010',
    clientDownload: 'https://www.123pan.com/s/QPp0Vv-A8gud',
    github: 'https://github.com/Bluecraft-Server/Website',
    email: 'c99484711@126.com',
  },
  promoVideo: {
    bvid: 'BV1vi1CYTEkq',
    embedUrl: 'https://player.bilibili.com/player.html?isOutside=true&aid=113263773746533&bvid=BV1vi1CYTEkq&cid=26177702839&p=1&autoplay=1',
    watchUrl: 'https://www.bilibili.com/video/BV1vi1CYTEkq/',
    title: 'Bluecraft 服务器宣传片',
  },
  bgm: {
    credit: 'Powered by MZCompute GmbH (mingze.de)',
    tracks: [
      {
        title: '大运动会 - Bluecraft BGM',
        src: '/audio/dayundonghui.mp3',
      },
    ],
  },
  navItems: [
    { label: '主页', href: '/#hero', sectionId: 'hero' },
    { label: '服务器', href: '/#servers', sectionId: 'servers' },
    { label: '关于与玩法', href: '/#about', sectionId: 'about' },
    { label: '公告动态', href: '/#notices', sectionId: 'notices' },
    { label: '建筑画廊', href: '/#architecture', sectionId: 'architecture' },
    { label: '看板娘', href: '/#mascot', sectionId: 'mascot' },
    { label: '硬件与团队', href: '/#hardware', sectionId: 'hardware' },
    { label: '封禁名单', href: '/ban-players', sectionId: 'ban-players', danger: true },
  ],
} as const;
