// pages/login/login.js
const defaultAvatarUrl = 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0'

Page({
  data: {
    userInfo: {
      avatarUrl: defaultAvatarUrl,
      nickName: ''
    }
  },

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    this.setData({ 'userInfo.avatarUrl': avatarUrl });
  },

  onInputChange(e) {
    const nickName = e.detail.value;
    this.setData({ 'userInfo.nickName': nickName });
  },

  handleLogin() {
    const { nickName, avatarUrl } = this.data.userInfo;
    if (!nickName) {
      wx.showToast({ title: '请输入昵称', icon: 'error' });
      return;
    }

    wx.showLoading({ title: '登录中...' });

    // ⚠️ 真实开发中这里用 wx.login 获取 code，传给后端换 openid
    // 本地测试为了能跑通数据库，我们传一个固定的测试OpenID
    const mockOpenid = 'test_user_888'; 

    wx.request({
      url: 'http://localhost:3000/api/login', // 确保你的后端地址正确
      method: 'POST',
      data: {
        openid: mockOpenid,
        nickname: nickName,
        avatarUrl: avatarUrl
      },
      success: (res) => {
        wx.hideLoading();
        if (res.statusCode === 200) {
          console.log('登录成功，后端返回:', res.data);
          
          // 存入缓存，供全局使用
          wx.setStorageSync('userProfile', {
            ...res.data, // 包含数据库里的 id, points 等
            isLogin: true
          });

          wx.showToast({ title: '登录成功' });
          
          // 延迟跳转，让用户看清提示
          setTimeout(() => {
            wx.reLaunch({ url: '/pages/index/index' }); // 使用 reLaunch 彻底关闭登录页
          }, 1000);
        } else {
          wx.showToast({ title: '登录失败: ' + res.statusCode, icon: 'none' });
        }
      },
      fail: (err) => {
        wx.hideLoading();
        console.error('请求后端失败:', err);
        wx.showModal({
          title: '连接失败',
          content: '无法连接到 http://localhost:3000。请检查：1. Node服务是否启动 2. 开发者工具是否勾选"不校验合法域名"',
          showCancel: false
        });
      }
    });
  }
})