// Illustrative data only. No external requests or tracking.
const root = document.querySelector('[data-demo]')
const dots = (total, active, other = 0) =>
  `<div class="dots" aria-hidden="true">${Array.from({length:total}, (_, i) =>
    `<i class="${i < active ? 'filled' : i < active + other ? 'extra' : ''}"></i>`).join('')}</div>`
const stats = items => `<div class="stats">${items.map(([label, value]) =>
  `<div>${label}<strong>${value}</strong></div>`).join('')}</div>`

// 15 of the 30 fictional applications were recommended by human reviewers.
// Each pair gives shared recommendations and model-only recommendations.
const versions = [[9,1],[11,3],[12,5],[14,7]]
const examples = {
  discovery: {
    caption: '虚构示例 · 同一份名单，改用手动发信',
    labels: ['发信时查重', '推荐前查重'],
    show(i) {
      return stats([['检索命中',10],['交付给同事',i ? 6 : 10],['其中已联系',i ? 0 : 4]]) +
        (i ? '先排除 4 条已有联系记录。即使用自己的邮箱，也不必再手动排查这 4 条。'
          : '同事在工具外写信，系统发信时的检查没有触发。4 位老联系人仍在新人名单里。')
    }
  },
  visits: {
    caption: '虚构示例 · 日历原有 8 条预约，每页读取 4 条',
    labels: ['单页读取','第二页失败','全部读完'],
    show(i) {
      return stats([['已读记录',i === 2 ? 7 : 4],['删除日程',[4,0,1][i]],['保留日程',[4,8,7][i]]]) +
        ['只拿第一页就清理。4 条日程消失，其中 3 条其实还有效。','新版发现第二页没有读完，这轮保留全部日程，等下次再试。','两页共 7 条预约。确认缺少的是取消的那 1 条，只清理这一条。'][i]
    }
  },
  search: {
    caption: '检索设计示例 · 试着从不同入口认识一个项目',
    labels: ['第一次听说','核对条件','准备申请'],
    show(i) {
      const [q, destination, check] = [
        ['哪里能找到一起做产品的伙伴？','项目介绍','能看出大家平时一起做什么，有没有实际例子？'],
        ['有原型，没成立公司，可以参加吗？','常见问题','能找到适用的条件和原文，确认它适用于这一期吗？'],
        ['报名要准备哪些材料？','申请说明','能在手机上读完要求，直接进入对应表单吗？']
      ][i]
      return `<div class="search-example"><b>${q}</b><span>落点 · ${destination}</span></div>${check}`
    }
  },
  counts: {
    caption: '模拟数据 · 推广费 600 元',
    labels: ['全部提交','本周去重','净新增'],
    show(i) {
      const count = [10, 8, 4][i]
      return dots(10, count) + stats([
        [['提交数','本周填表人数','首次出现人数'][i], count],
        [i ? '每人平均成本' : '每份表单成本', '¥' + 600 / count]
      ]) + ['收到 10 份表单。这里面有重复提交吗？',
        '有两人各提交了两次。10 份表单来自 8 个人。',
        '8 人里有 4 人以前就出现过。第一次见到的只有 4 人。'][i]
    }
  },
  history: {
    caption: '虚构示例 · 同一位申请人',
    labels: ['只留最新记录','保留历史'],
    show(i) {
      const events = [['09.08','报名活动','提交项目构想'],['10.16','首次沟通','演示早期原型'],['11.23','再次申请','附上新版作品']]
      return `<div class="events">${events.map(([date,label,detail],j)=>
        `<div class="${!i && j < 2 ? 'missing' : ''}"><span>${date}</span><b>${label}</b><span>${detail}</span></div>`).join('')}</div>`
        + (i ? '一个人，两个申请，三次事件。可以回看第一次沟通时，作品做到了哪一步。'
          : '只看最近一行，前两次接触都丢了。你还能判断这个项目迭代了多久吗？')
    }
  },
  evaluation: {
    caption: '虚构数据 · 仅演示取舍，不代表 SP1 的评测数值',
    labels: ['第一版','第二版','第三版','第四版'],
    show(i) {
      const [hit, extra] = versions[i]
      const total = hit + extra
      return dots(30, hit, extra) +
        '<div class="legend">黑色为双方都推荐，灰色为仅模型推荐，空心为模型未推荐</div>' +
        stats([['推荐人数',total],['漏掉人数',15-hit],['推荐精确率',Math.round(100*hit/total)+'%']]) +
        `30 份材料中，人工建议继续聊的有 15 份。这版找回了其中 ${hit} 份，还多推荐了 ${extra} 份。`
    }
  },
  orders: {
    caption: 'StatPick · 模拟订单',
    labels: ['包含团购', '去掉两笔团购'],
    show(i) {
      const orders = [180,199,220,240,260,280,300,350,5200,6800].slice(0, i ? 8 : 10)
      const half = orders.length / 2
      const mean = orders.reduce((sum,x)=>sum+x,0) / orders.length
      const median = (orders[half-1] + orders[half]) / 2
      return stats([['订单数',orders.length],['均值','¥'+mean.toFixed(1)],['中位数','¥'+median]]) +
        '每笔金额（元） · ' + orders.join('，')
    }
  }
}

function capacity() {
  root.innerHTML = `<div class="demo capacity">
    <div class="caption">虚构示例 · 人工推荐 15 份，每份读 6 分钟</div>
    <label for="limit">今天最多看几份？ <output for="limit"></output></label>
    <input id="limit" type="range" min="1" max="21" value="10">
    <div class="legend">双方都推荐的份数 · 灰色部分随顺序变化</div>
    <div class="ranges"></div>
    <div class="result" aria-live="polite"></div>
  </div>`
  const limit = root.querySelector('input')
  function update() {
    const slots = limit.valueAsNumber
    root.querySelector('output').value = slots + ' 份 / ' + slots * 6 + ' 分钟'
    root.querySelector('.ranges').innerHTML = versions.map(([hit,extra], i) => {
      const read = Math.min(slots,hit+extra)
      const low = Math.max(0,read-extra)
      const high = Math.min(read,hit)
      const range = low === high ? low : low + '–' + high
      return `<div><span>第${'一二三四'[i]}版</span>
        <span class="track" aria-hidden="true"><i style="width:${100*low/15}%"></i><i style="width:${100*(high-low)/15}%"></i></span>
        <b>${range} 份</b></div>`
    }).join('')
    const [hit, extra] = versions.at(-1)
    const remaining = hit + extra - slots
    root.querySelector('.result').textContent = remaining
      ? `第四版还剩 ${remaining} 份没读。按不同顺序阅读，你会看到双方都推荐的申请最少 ${Math.max(0,slots-extra)} 份，最多 ${Math.min(slots,hit)} 份。`
      : '四版的推荐名单都能看完，顺序不再影响结果。第四版比第一版多用 66 分钟，净多找到 5 份。'
  }
  limit.addEventListener('input',update)
  update()
}

function choices(demo) {
  root.innerHTML = `<div class="demo">
    <div class="caption">${demo.caption}</div>
    <div class="choices">${demo.labels.map(label =>
      `<button type="button" aria-pressed="false">${label}</button>`).join('')}</div>
    <div aria-live="polite" aria-atomic="true" class="result"></div>
  </div>`
  const options = root.querySelectorAll('button')
  function select(index) {
    options.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)))
    root.querySelector('.result').innerHTML = demo.show(index)
  }
  options.forEach((button,i) => button.addEventListener('click', () => select(i)))
  select(0)
}

if (root.dataset.demo === 'capacity') capacity()
else choices(examples[root.dataset.demo])
