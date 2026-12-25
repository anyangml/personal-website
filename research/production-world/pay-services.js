// One illustrative contract per service, not an assertion about actual counterparties.
// Indices refer to graphFor(route).points. A diagram may show an asset, information,
// or a beneficiary without a corresponding payment. Only named current purchases
// enter inputs. Resold inventory is separate from the distributor's own services.
const payServices={
  gb5011:{payer:2,inputs:[0,3],kind:'fee',note:['咖啡馆按包工包料合同付款，装修队采购地砖和灯具。','The café pays for a complete fit-out. The contractor buys tiles and lights.']},

  // Wholesale and retail
  gb5113:{payer:2,stock:0,inputs:[3],kind:'trade',note:['牧场按到场价买饲料，批发商负责进货和送货。','The dairy farm pays a delivered price. The wholesaler buys feed and hires a carrier.']},
  gb5123:{payer:2,stock:0,inputs:[3],kind:'trade',note:['超市向批发站买菜，批发站向基地进货并请冷藏车队送货。','The supermarket buys vegetables from the wholesaler, who pays the grower and the chilled carrier.']},
  gb5212:{payer:2,stock:0,inputs:[3],kind:'trade',note:['顾客在超市结账。这里假设超市向乳厂进货，另付冷链运费。','The shopper pays the supermarket. Here the store buys milk from the dairy and pays freight separately.']},
  gb5267:{payer:2,stock:0,inputs:[],kind:'trade',note:['车主支付充电总价。把购电和充电服务分开，建站接线不按次支付。','The driver pays for charging. Separate electricity from the charging service and leave out initial wiring.']},
  gb5292:{payer:2,stock:0,inputs:[3],kind:'trade',note:['顾客买包邮衣物，网店向制衣厂进货并向快递公司付运费。','The shopper pays a delivered price. The online store pays the garment factory and the courier.']},

  // Transportation and logistics
  gb5311:{payer:2,inputs:[3],kind:'fee',note:['旅客付票款，运营方按约向车站付客运服务费。列车分多年使用。','Passengers buy tickets. The operator pays the station for passenger services and uses trains over many years.']},
  gb5320:{payer:2,inputs:[3],kind:'fee',note:['铁矿付运费，铁路货运部向场站购买编组服务。矿石货值另算。','The mine pays freight. The railway buys marshalling services. The ore itself is outside this bill.']},
  gb5411:{payer:2,inputs:[3],kind:'fee',note:['只追踪乘客的票款，公交公司另向充电站付费。未计财政补贴。','Follow passenger fares alone. The bus operator pays the charging station. Subsidies are excluded.']},
  gb5412:{payer:2,inputs:[3],kind:'fee',note:['居民付票款，运营公司买牵引用电。补贴和购车投资另算。','Riders pay fares and the metro buys traction power. Subsidies and train investment are separate.']},
  gb5432:{payer:2,inputs:[3],kind:'fee',note:['乳厂付配送费，车队外包车辆检修。车上的奶归货主。','The dairy pays for delivery. The carrier outsources repairs. The milk belongs to the shipper.']},
  gb5532:{payer:2,inputs:[],kind:'fee',note:['船公司按次付靠泊服务费。泊位和岸桥是长期设施，这一单不再买一次。','The shipping line pays for a port call. Berths and cranes serve many calls and are excluded from current purchases.']},
  gb5611:{payer:2,inputs:[0,3],kind:'fee',note:['按航空公司取得的客票收入计算。航司支付机场保障费和航油款，代收款另算。','Use the airline’s ticket revenue after pass-through charges. The airline pays for airport services and fuel.']},
  gb5612:{payer:2,inputs:[3],kind:'fee',note:['手机厂付零件空运费，承运人付机场保障费。零件货值另算。','The phone factory pays freight. The carrier pays for ground handling. The parts are outside the bill.']},
  gb5720:{payer:2,inputs:[],kind:'fee',note:['炼厂只付管输费。原油货值、铺管和买泵的投资另算。','The refinery pays a transport tariff. Oil, pipelines and pumps are outside this service bill.']},
  gb5810:{payer:2,inputs:[0,3],kind:'fee',note:['跨境网店付全程运费，联运公司分别购买铁路运力和船舱。','The online store pays for the full journey. The operator buys rail capacity and vessel space.']},
  gb5930:{payer:2,inputs:[0,3],kind:'fee',note:['超市付保管费，冷库买电并委托维修厂检修机组。货物仍归超市。','The supermarket pays for storage and keeps the goods. The warehouse buys electricity and equipment servicing.']},
  gb6020:{payer:2,inputs:[0,3],kind:'fee',note:['假设收件人到付，快递方包纸箱并外包干线运输。包裹货值另算。','Assume the recipient pays shipping on delivery. The courier buys cartons and line haul. Contents are excluded.']},

  // Hospitality
  gb6110:{payer:2,inputs:[0,3],kind:'fee',note:['旅客向酒店付房费，酒店把床品洗涤和客房清洁交给两家服务商。','Guests pay the hotel. The hotel contracts out laundry and room cleaning separately.']},
  gb6130:{payer:2,inputs:[0],kind:'fee',note:['住客到店付房费，民宿向平台付预订佣金。家具分多年使用。','Guests pay at the property. The host pays the platform a booking commission and reuses the furniture.']},
  gb6220:{payer:2,inputs:[0,3],kind:'fee',note:['顾客在店里买套餐，快餐店直接采购大米和鸡肉。','The diner buys a meal in the restaurant. The restaurant buys rice and chicken directly.']},
  gb6232:{payer:2,inputs:[0,3],kind:'fee',note:['顾客在店内买拿铁，咖啡馆采购烘焙豆和鲜奶。','A customer buys a latte in the café. The café buys roasted beans and fresh milk.']},
  gb6239:{payer:2,inputs:[0,3],kind:'fee',note:['顾客买鲜奶茶，门店向茶商和乳厂分别进货。','A customer buys fresh milk tea. The shop buys tea and milk from separate suppliers.']},
  gb6242:{payer:3,inputs:[],kind:'fee',note:['假设平台按单向配送站付运费。餐食只是交给骑手运送，餐费另算。','The platform pays the delivery station per order. The courier carries the meal without buying it.']},

  // Digital services
  gb6312:{payer:2,inputs:[3],kind:'fee',note:['用户付通信套餐费，运营商支付基站电费。基站设备分期使用。','The subscriber pays for a mobile plan. The operator pays for electricity and uses base stations over time.']},
  gb6432:{payer:3,inputs:[0],kind:'fee',note:['快餐店按订单付平台服务费，平台按期租用点餐系统。代收餐款和运费另算。','The restaurant pays a platform fee. The platform subscribes to ordering software. Food and delivery payments are separate.']},
  gb6450:{payer:2,inputs:[3],kind:'fee',note:['网店按用量付云服务费，数据中心租用专线。服务器购置另算。','The store pays for cloud usage. The data centre leases a network line. Server purchases are separate.']},
  gb6511:{payer:2,inputs:[0],kind:'fee',note:['整机厂支付预装授权费，系统开发商租用测试算力。整机售价另算。','The PC maker pays a preinstallation licence fee. The developer rents cloud capacity for tests. The PC sale is separate.']},
  gb6513:{payer:2,inputs:[0],kind:'fee',note:['咖啡馆向工作室付软件开发费，工作室按需租用云测试环境。','The café pays for software development. The studio rents a cloud test environment on demand.']},
  gb6520:{payer:['委托设计的品牌方','Commissioning brand'],inputs:[0],kind:'fee',note:['品牌方委托设计并付款，设计公司按期租用软件。晶圆厂接收版图，代工费另算。','A brand pays for design. The designer subscribes to software. The foundry receives the layout under a separate manufacturing contract.']},

  // Financial services: service output only, never transaction principal.
  gb6621:{payer:4,inputs:[0,3],kind:'fee',note:['假设超市付银行转账手续费。银行购买结算系统运维和专线，蔬菜货款另算。','The supermarket pays a transfer fee. The bank buys software support and connectivity. The vegetable payment is separate.']},
  gb6712:{payer:2,inputs:[3],kind:'fee',note:['只看投资者付给券商的净佣金。券商租用交易终端，成交款和代收规费另算。','Use the broker’s commission net of pass-through fees. The broker rents trading software. Securities principal is excluded.']},
  gb6820:{payer:2,inputs:[3],kind:'fee',note:['按跨境网店保费中的保险服务部分折算，保险公司可外包公估。保费全额和赔款另算。','Use only the insurance service component of the seller’s premium. The insurer hires loss adjusters. The full premium and claims are excluded.']},
  gb6930:{payer:2,inputs:[0,3],kind:'fee',note:['只看便利店承担的支付服务费。支付机构购买银行结算和网络服务，顾客货款另算。','Use the store’s payment processing fee. The processor buys bank settlement and connectivity. Customer purchases are separate.']},

  // Property and business services
  gb7020:{payer:2,inputs:[0,3],kind:'fee',note:['居民付物业费，物业公司外包楼道保洁和绿化养护。维修基金另算。','Residents pay management fees. The manager contracts out cleaning and landscaping. Reserve funds are separate.']},
  gb7040:{payer:2,inputs:[3],kind:'fee',note:['仓储公司付租金，出租方另付园区维护费。建仓投资不按期重付。','The warehousing firm pays rent. The landlord pays for upkeep. Original construction is a long-term investment.']},
  gb7113:{payer:2,inputs:[3],kind:'fee',note:['铁路工地付租金，由出租方委托车间保养挖掘机。购机投资另算。','The rail project pays rent. The lessor hires a workshop to service the excavator. Equipment purchases are separate.']},
  gb7291:{payer:2,inputs:[0,3],kind:'fee',note:['假设旅行社自营打包行程，游客付团费，旅行社向酒店和车队采购。','The agency sells its own tour package. Travellers pay the agency, which books hotel rooms and coaches.']},

  // Research, environment and municipal services
  gb7310:{payer:['科研项目资助方','Research funder'],inputs:[3],kind:'budget',note:['天文台用项目经费购买算力。大学获得共享数据，望远镜购置另算。','A grant funds telescope operations and computing. The university receives shared data. Telescope purchases are separate.']},
  gb7410:{payer:['气象业务经费','Weather service budget'],inputs:[3],kind:'budget',note:['气象台用业务经费购买算力，居民免费接收公共预报。','The weather service buys computing with its operating budget. Residents receive public forecasts free of charge.']},
  gb7452:{payer:2,inputs:[3],kind:'fee',note:['手机厂付检测费，实验室委托计量机构校准仪器。面板厂只送样。','The phone maker pays for testing. The lab buys calibration services. The panel maker supplies samples without charge.']},
  gb7514:{payer:['节能推广项目','Efficiency programme'],inputs:[],kind:'budget',note:['项目经费支持节能示范，水厂参与试用。电机和电表按可重复使用的设备处理。','Programme funds support demonstrations at a water plant. Motors and meters are treated as reusable equipment.']},
  gb7640:{payer:['水文监测经费','Hydrology budget'],inputs:[3],kind:'budget',note:['水文站从运行预算中支付数据传输费。防洪管理站接收共享记录。','The station buys data transmission from its operating budget. Flood managers receive shared records.']},
  gb7721:{payer:['河道治理项目','River restoration programme'],inputs:[0],kind:'budget',note:['项目经费拨给治理队，假设另行采购监测服务。沿河居民受益，水泵购置另算。','The project funds a crew that buys monitoring services. Residents benefit. Pump purchases are separate.']},
  gb7820:{payer:['市政环卫经费','Municipal sanitation budget'],inputs:[3],kind:'budget',note:['市政经费支持车队清运生活垃圾，车队外包车辆保养。购车另算。','The municipal budget funds waste collection. The fleet outsources maintenance. Truck purchases are separate.']},
  gb7850:{payer:['公园运营经费','Public park budget'],inputs:[0,3],kind:'budget',note:['免费开放的公园用养护经费补种树苗、购买绿化服务。','A free public park uses maintenance funds for replacement saplings and landscaping services.']},
  gb7920:{payer:['土地调查项目','Land survey programme'],inputs:[0],kind:'budget',note:['调查站用项目经费采购遥感影像，规划院共享成果。测量设备另算。','The survey programme buys remote sensing imagery and shares results with planners. Equipment is separate.']},

  // Household and repair services
  gb8030:{payer:2,inputs:[0],kind:'fee',note:['酒店按批次付洗涤费，洗衣厂采购洗涤剂。洗衣设备分多年使用。','The hotel pays by the batch. The laundry buys detergent and reuses washing equipment.']},
  gb8040:{payer:2,inputs:[3],kind:'fee',note:['顾客支付洗剪费用，门店采购洗发水。剪刀按耐用工具处理。','The customer pays for a wash and cut. The salon buys shampoo and reuses scissors.']},
  gb8111:{payer:2,inputs:[0,3],kind:'fee',note:['车主支付含材料的维修费，维修站采购轮胎和其他配件。','The driver pays for repairs including parts. The garage buys tyres and other spares.']},
  gb8122:{payer:2,inputs:[0],kind:'fee',note:['顾客付换屏总价，维修店采购替换屏。测试仪表重复使用。','The customer pays for a screen replacement. The repair shop buys a screen and reuses its test equipment.']},
  gb8211:{payer:2,inputs:[0,3],kind:'fee',note:['商场按合同付保洁费，保洁公司采购日常消耗的刷具和清洁剂。','The mall pays its cleaning contractor. The contractor buys consumable brushes and cleaning products.']},
  gb8222:{payer:2,inputs:[3],kind:'fee',note:['宠物主人付诊疗费，宠物医院按期租用预约系统。诊疗器械重复使用。','The pet owner pays for treatment. The clinic subscribes to booking software and reuses its instruments.']},
  gb8224:{payer:2,inputs:[0,3],kind:'fee',note:['主人支付含食宿的寄养费，寄养店负责采购猫砂和宠物粮。','The owner pays for boarding with meals. The boarding facility buys litter and pet food.']},

  // Education, health and social care
  gb8321:{payer:['义务教育经费','Public education budget'],inputs:[0],kind:'budget',note:['假设学校用教育经费订购当期发放的课本。学生免费上课，课桌椅重复使用。','The school uses public funds to order textbooks for this term. Pupils attend free of charge and desks are reused.']},
  gb8411:{payer:2,inputs:[0,3],kind:'fee',note:['以一次自费门诊为例，医院采购敷料并按期支付挂号系统运维费。','Assume a self-paid visit. The hospital buys dressings and pays for ongoing registration software support.']},
  gb8514:{payer:2,inputs:[0,3],kind:'fee',note:['假设住户自费入住，养老院外包配餐和床品洗涤。','The resident pays for care directly. The home contracts out meals and laundry.']},

  // Culture and recreation
  gb8621:{payer:2,inputs:[0,3],kind:'fee',note:['书店按进货价向出版社结算，出版社支付约定的稿酬和印制费。','The bookshop pays the publisher at the supply price. The publisher pays the writer’s studio and the printer.']},
  gb8730:{payer:2,inputs:[0,3],kind:'fee',note:['电视台委托制作节目，制作公司外购剧本、按天租用摄影器材。','The broadcaster commissions a programme. The producer buys the script and hires camera gear by the day.']},
  gb8760:{payer:2,inputs:[0],kind:'fee',note:['观众买票，影院按合同向发行方支付放映授权费。放映机分多年使用。','The audience buys tickets. The cinema pays screening rights to the distributor and reuses the projector.']},
  gb8831:{payer:['公共图书馆经费','Public library budget'],inputs:[3],kind:'budget',note:['图书馆用运行经费租用借阅系统。居民免费借阅，长期馆藏购置另算。','The library uses operating funds for a lending software subscription. Loans are free. Long-term collection purchases are separate.']},
  gb8850:{payer:['博物馆展览经费','Museum exhibition budget'],inputs:[3],kind:'budget',note:['以免费临展为例，馆方委托设计展陈，文保机构共享资料。','A free temporary exhibition commissions display design. A conservation agency shares documentation without charge.']},
  gb8921:{payer:2,inputs:[3],kind:'fee',note:['主办方付场租，体育馆另请保洁公司清场。赛事门票另算。','The organiser pays venue hire. The venue contracts out cleaning. Event ticket revenue is separate.']},
  gb8930:{payer:2,inputs:[3],kind:'fee',note:['按当期健身服务费计算，健身房向业主付租金。预付卡余额和设备购置另算。','Use fees earned this period. The gym pays rent. Prepaid balances and equipment purchases are excluded.']},
  gb9020:{payer:2,inputs:[3],kind:'fee',note:['游客买入园票，游乐园支付设备运行电费。设施购置另算。','Visitors pay admission. The park buys electricity to operate rides. Ride purchases are separate.']},

  // Non-market services and international cooperation
  gb9100:{payer:['基层工作经费','Local operations budget'],inputs:[],kind:'budget',note:['以协调活动的工作经费为例。居委会提出需求，街道提供场地信息，双方不按条收费。','Operating funds support coordination. The committee shares needs and the local office supplies venue details without charging.']},
  gb9221:{payer:['政务服务经费','Public service budget'],inputs:[0,3],kind:'budget',note:['大厅用运行经费支付系统运维和专线费。居民免费获得办事引导。','The service centre funds software maintenance and connectivity from its budget. Residents receive guidance free of charge.']},
  gb9310:{payer:['调研工作经费','Consultation budget'],inputs:[],kind:'budget',note:['工作经费用于开展调研。居民意见和公交客流记录按共享资料处理。','The budget supports consultation. Resident feedback and ridership records are shared without charge.']},
  gb9411:{payer:['社保经办经费','Administration budget'],inputs:[0,3],kind:'budget',note:['只追踪经办机构的系统运维和银行服务等支出。参保缴费和养老金另算。','Follow administration expenses such as software support and bank services. Contributions and pension payments are separate.']},
  gb9522:{payer:['协会会费预算','Association dues budget'],inputs:[3],kind:'budget',note:['协会用会费预算购买会务服务。养老院提出需求，培训学校接收需求。','Membership dues fund event services. Care homes share their needs and the training school receives those requests.']},
  gb9610:{payer:['社区工作经费','Community operating budget'],inputs:[],kind:'budget',note:['议事活动使用社区经费。物业提供资料，街道协助协调，两项均假设免费。','Community funds support meetings. Property records and local coordination are provided free of charge.']},
  gb9700:{payer:['成员分摊经费','Member contributions'],inputs:[3],kind:'budget',note:['国际组织用成员分摊的经费委托翻译。统计机构提供资料，大学共享成果。','Member contributions fund translation. Statistical offices share data and universities receive results.']}
}
