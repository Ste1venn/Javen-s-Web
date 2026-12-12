// Illustrative data only. No external requests or tracking.
const root = document.querySelector('[data-demo]')
const dots = (total, active, other = 0) =>
  `<div class="dots" aria-hidden="true">${Array.from({length:total}, (_, i) =>
    `<i class="${i < active ? 'filled' : i < active + other ? 'extra' : ''}"></i>`).join('')}</div>`
const stats = items => `<div class="stats">${items.map(([label, value]) =>
  `<div>${label}<strong>${value}</strong></div>`).join('')}</div>`

const examples = {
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
      // Of 30 hypothetical examples, human reviewers would advance 15.
      const [hit, extra] = [[9,1],[11,3],[12,5],[14,7]][i]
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

const demo = examples[root.dataset.demo]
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
