import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import TimeAgo from 'react-timeago';
import { useSelector } from 'react-redux';

const ChatInterface = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState({});
  const [typing, setTyping] = useState({});
  const [typingTimeout, setTypingTimeout] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [botTyping, setBotTyping] = useState(false);
  const [botContext, setBotContext] = useState({
    userName: '',
    conversationStage: 'greeting',
    lastQuery: '',
    cart: [],
    browsedProducts: [],
    preferences: {}
  });
  
  const messagesEndRef = useRef(null);
  const socket = useRef(null);
  
  // Enhanced E-commerce Bot
  const ecommerceBot = {
    _id: 'ecommerce-bot',
    name: 'Maya',
    title: 'Shopping Assistant',
    avatar: null,
    status: 'Online',
    isBot: true
  };

  // Expanded product catalog
  const productCatalog = [
    {
      id: 1,
      name: "AirPods Pro 3rd Gen",
      price: 249.99,
      originalPrice: 279.99,
      category: "Electronics",
      subCategory: "Audio",
      inStock: true,
      stockCount: 15,
      rating: 4.8,
      reviews: 1247,
      description: "Industry-leading noise cancellation with spatial audio",
      image: "https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=300&h=300&fit=crop",
      features: ["Active Noise Cancellation", "Spatial Audio", "6 Hour Battery"],
      tags: ["wireless", "apple", "headphones", "noise cancellation"]
    },
    {
      id: 2,
      name: "Apple Watch Series 9",
      price: 399.99,
      category: "Electronics",
      subCategory: "Wearables",
      inStock: true,
      stockCount: 8,
      rating: 4.9,
      reviews: 892,
      description: "Advanced health tracking with ECG and blood oxygen monitoring",
      image: "https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=300&h=300&fit=crop",
      features: ["ECG Monitoring", "Blood Oxygen", "GPS", "Water Resistant"],
      tags: ["smartwatch", "apple", "fitness", "health"]
    },
    {
      id: 3,
      name: "Premium Cotton Hoodie",
      price: 79.99,
      originalPrice: 99.99,
      category: "Clothing",
      subCategory: "Outerwear",
      inStock: false,
      stockCount: 0,
      rating: 4.6,
      reviews: 543,
      description: "Ultra-soft premium cotton hoodie in multiple colors",
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=300&h=300&fit=crop",
      features: ["100% Cotton", "Machine Washable", "Unisex Design"],
      tags: ["hoodie", "cotton", "casual", "comfortable"],
      expectedRestock: "2025-08-15"
    },
    {
      id: 4,
      name: "Smart Coffee Maker Pro",
      price: 189.99,
      category: "Home & Kitchen",
      subCategory: "Appliances",
      inStock: true,
      stockCount: 12,
      rating: 4.7,
      reviews: 324,
      description: "WiFi-enabled coffee maker with app control and scheduling",
      image: "https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300&h=300&fit=crop",
      features: ["WiFi Enabled", "12-Cup Capacity", "Programmable Timer"],
      tags: ["coffee", "smart", "wifi", "programmable"]
    },
    {
      id: 5,
      name: "Wireless Gaming Mouse",
      price: 69.99,
      category: "Electronics",
      subCategory: "Gaming",
      inStock: true,
      stockCount: 25,
      rating: 4.5,
      reviews: 678,
      description: "High-precision gaming mouse with RGB lighting",
      image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=300&h=300&fit=crop",
      features: ["16000 DPI", "RGB Lighting", "Wireless", "Gaming Grade"],
      tags: ["gaming", "mouse", "wireless", "rgb"]
    },
    {
      id: 6,
      name: "Yoga Mat Premium",
      price: 39.99,
      category: "Sports & Fitness",
      subCategory: "Yoga",
      inStock: true,
      stockCount: 30,
      rating: 4.8,
      reviews: 412,
      description: "Eco-friendly yoga mat with superior grip and cushioning",
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=300&h=300&fit=crop",
      features: ["Eco-Friendly", "Non-Slip", "6mm Thick", "Carry Strap"],
      tags: ["yoga", "fitness", "eco-friendly", "exercise"]
    },
    {
      id: 7,
      name: "LED Desk Lamp",
      price: 45.99,
      category: "Home & Office",
      subCategory: "Lighting",
      inStock: true,
      stockCount: 18,
      rating: 4.4,
      reviews: 234,
      description: "Adjustable LED desk lamp with touch controls and USB charging",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop",
      features: ["Touch Control", "USB Charging Port", "Adjustable", "Energy Efficient"],
      tags: ["lamp", "led", "desk", "office", "adjustable"]
    },
    {
      id: 8,
      name: "Bluetooth Speaker Waterproof",
      price: 59.99,
      category: "Electronics",
      subCategory: "Audio",
      inStock: true,
      stockCount: 22,
      rating: 4.6,
      reviews: 789,
      description: "Portable waterproof speaker with 360° sound",
      image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=300&h=300&fit=crop",
      features: ["Waterproof", "360° Sound", "12 Hour Battery", "Bluetooth 5.0"],
      tags: ["speaker", "bluetooth", "waterproof", "portable"]
    }
  ];

  // Advanced bot response system
  const getBotResponse = async (userMessage, context = botContext) => {
    const message = userMessage.toLowerCase();
    
    // Simulate realistic typing time based on response complexity
    setBotTyping(true);
    const typingDuration = Math.min(3000, 800 + userMessage.length * 50 + Math.random() * 1500);
    await new Promise(resolve => setTimeout(resolve, typingDuration));
    setBotTyping(false);

    // Extract user name from first interaction
    if (!context.userName && (message.includes('my name is') || message.includes("i'm "))) {
      const nameMatch = message.match(/(?:my name is|i'm|call me)\s+([a-zA-Z]+)/);
      if (nameMatch) {
        context.userName = nameMatch[1];
        setBotContext(prev => ({ ...prev, userName: nameMatch[1] }));
        return {
          type: 'text',
          content: `Nice to meet you, ${nameMatch[1]}! 😊 I'm Maya, your personal shopping assistant. I'm here to help you find exactly what you're looking for. What can I help you with today?`
        };
      }
    }

    // Greeting responses
    if (message.includes('hello') || message.includes('hi') || message.includes('hey') || context.conversationStage === 'greeting') {
      setBotContext(prev => ({ ...prev, conversationStage: 'active' }));
      const greetings = [
        `Hello there! 👋 I'm Maya, your personal shopping assistant. I'm excited to help you find amazing products today!`,
        `Hi! Welcome to our store! I'm Maya and I love helping customers discover great products. What brings you here today?`,
        `Hey! Great to see you! I'm Maya, and I'm here to make your shopping experience fantastic. How can I assist you?`
      ];
      return {
        type: 'text',
        content: greetings[Math.floor(Math.random() * greetings.length)]
      };
    }

    // Product search with intelligent matching
    if (message.includes('search') || message.includes('find') || message.includes('looking for') || message.includes('show me') || message.includes('need')) {
      const searchTerms = message.split(' ').filter(term => term.length > 2);
      const matchingProducts = productCatalog.filter(product => {
        return searchTerms.some(term => 
          product.name.toLowerCase().includes(term) ||
          product.category.toLowerCase().includes(term) ||
          product.subCategory.toLowerCase().includes(term) ||
          product.tags.some(tag => tag.includes(term)) ||
          product.description.toLowerCase().includes(term)
        );
      });

      if (matchingProducts.length > 0) {
        setBotContext(prev => ({ ...prev, lastQuery: userMessage, browsedProducts: [...prev.browsedProducts, ...matchingProducts.map(p => p.id)] }));
        
        const responses = [
          `Great choice! I found ${matchingProducts.length} amazing product${matchingProducts.length > 1 ? 's' : ''} for you:`,
          `Perfect! Here are ${matchingProducts.length} product${matchingProducts.length > 1 ? 's' : ''} that match what you're looking for:`,
          `Excellent! I've got ${matchingProducts.length} fantastic option${matchingProducts.length > 1 ? 's' : ''} for you:`
        ];
        
        return {
          type: 'product_list',
          content: responses[Math.floor(Math.random() * responses.length)],
          products: matchingProducts.slice(0, 4) // Limit to 4 products
        };
      } else {
        const suggestions = [
          "I couldn't find exactly what you're looking for, but let me suggest some popular categories: Electronics, Clothing, Home & Kitchen, or Sports & Fitness. Which interests you?",
          "Hmm, no exact matches. How about browsing our trending categories? We have amazing Electronics, stylish Clothing, Home & Kitchen essentials, and Sports & Fitness gear!",
          "No direct matches, but I'd love to help you explore! Try searching for specific items like 'headphones', 'watch', 'coffee maker', or browse our categories."
        ];
        return {
          type: 'text',
          content: suggestions[Math.floor(Math.random() * suggestions.length)]
        };
      }
    }

    // Specific product inquiries
    if (message.includes('airpods') || message.includes('headphones') || message.includes('earbuds')) {
      const audioProducts = productCatalog.filter(p => p.subCategory === 'Audio');
      return {
        type: 'product_list',
        content: "🎧 Here are our premium audio products:",
        products: audioProducts
      };
    }

    if (message.includes('watch') || message.includes('smartwatch')) {
      const watchProducts = productCatalog.filter(p => p.tags.includes('smartwatch'));
      return {
        type: 'product_list',
        content: "⌚ Check out our smart watches:",
        products: watchProducts
      };
    }

    // Price and deals
    if (message.includes('price') || message.includes('cost') || message.includes('how much') || message.includes('cheap') || message.includes('deal')) {
      const dealsProducts = productCatalog.filter(p => p.originalPrice && p.originalPrice > p.price);
      if (dealsProducts.length > 0) {
        return {
          type: 'product_list',
          content: "💰 Here are our best deals right now - limited time offers!",
          products: dealsProducts
        };
      } else {
        return {
          type: 'text',
          content: "Our prices are always competitive! Here's a quick overview:\n\n💰 Under $50: Yoga Mat, LED Lamp, Bluetooth Speaker\n💰 $50-$100: Gaming Mouse, Cotton Hoodie\n💰 $100+: Coffee Maker, Smart Watch, AirPods\n\nWant details on any specific item?"
        };
      }
    }

    // Stock and availability
    if (message.includes('stock') || message.includes('available') || message.includes('in stock') || message.includes('inventory')) {
      const inStockProducts = productCatalog.filter(p => p.inStock);
      const outOfStockProducts = productCatalog.filter(p => !p.inStock);
      
      let response = `📦 Stock Update:\n\n✅ ${inStockProducts.length} items available\n❌ ${outOfStockProducts.length} items temporarily out of stock\n\n`;
      
      if (outOfStockProducts.length > 0) {
        const restockItem = outOfStockProducts[0];
        response += `The ${restockItem.name} will be back in stock on ${new Date(restockItem.expectedRestock).toLocaleDateString()}!\n\n`;
      }
      
      response += "Would you like to see what's available or get notified when out-of-stock items return?";
      
      return { type: 'text', content: response };
    }

    // Categories and browsing
    if (message.includes('categories') || message.includes('what do you sell') || message.includes('browse')) {
      const categories = [...new Set(productCatalog.map(p => p.category))];
      return {
        type: 'category_list',
        content: "🛍️ Browse our amazing categories:",
        categories: categories.map(cat => ({
          name: cat,
          count: productCatalog.filter(p => p.category === cat).length,
          emoji: {
            'Electronics': '📱',
            'Clothing': '👕',
            'Home & Kitchen': '🏠',
            'Sports & Fitness': '💪',
            'Home & Office': '🏢'
          }[cat] || '🛒'
        }))
      };
    }

    // Recommendations with personalization
    if (message.includes('recommend') || message.includes('suggest') || message.includes('popular') || message.includes('best')) {
      let recommendedProducts;
      
      if (context.browsedProducts.length > 0) {
        // Personalized recommendations based on browsing history
        const browsedCategories = productCatalog
          .filter(p => context.browsedProducts.includes(p.id))
          .map(p => p.category);
        
        recommendedProducts = productCatalog
          .filter(p => browsedCategories.includes(p.category) && !context.browsedProducts.includes(p.id))
          .sort((a, b) => b.rating - a.rating)
          .slice(0, 3);
          
        if (recommendedProducts.length > 0) {
          return {
            type: 'product_list',
            content: "✨ Based on what you've been looking at, I think you'll love these:",
            products: recommendedProducts
          };
        }
      }
      
      // Popular/trending products
      recommendedProducts = productCatalog
        .sort((a, b) => b.rating * b.reviews - a.rating * a.reviews)
        .slice(0, 3);
        
      return {
        type: 'product_list',
        content: "🔥 Here are our most popular items right now:",
        products: recommendedProducts
      };
    }

    // Cart functionality
    if (message.includes('cart') || message.includes('add to cart') || message.includes('buy')) {
      if (context.cart.length === 0) {
        return {
          type: 'text',
          content: "🛒 Your cart is currently empty. Browse our products and I'll help you add items to your cart! You can say 'add [product name] to cart' when you find something you like."
        };
      } else {
        const cartTotal = context.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
        return {
          type: 'cart_summary',
          content: "🛒 Here's what's in your cart:",
          cart: context.cart,
          total: cartTotal
        };
      }
    }

    // Help and features
    if (message.includes('help') || message.includes('what can you do') || message.includes('features')) {
      const userName = context.userName ? `, ${context.userName}` : '';
      return {
        type: 'text',
        content: `I'm here to help you${userName}! Here's what I can do:\n\n🔍 **Smart Search** - Find products by name, category, or description\n💰 **Price Comparison** - Check prices and find the best deals\n📦 **Stock Updates** - Real-time inventory information\n⭐ **Personalized Recommendations** - Suggestions based on your interests\n🛒 **Cart Management** - Add items and track your selections\n📱 **Product Details** - Reviews, ratings, and specifications\n🚚 **Order Support** - Track shipments and handle returns\n\nJust ask me anything naturally - I understand conversational language!`
      };
    }

    // Specific product details request
    const productNameMatch = productCatalog.find(p => 
      p.name.toLowerCase().includes(message) || 
      message.includes(p.name.toLowerCase())
    );
    
    if (productNameMatch) {
      setBotContext(prev => ({ 
        ...prev, 
        browsedProducts: [...prev.browsedProducts, productNameMatch.id],
        lastQuery: userMessage 
      }));
      
      return {
        type: 'product_detail',
        content: `Here are the details for the ${productNameMatch.name}:`,
        product: productNameMatch
      };
    }

    // Order tracking
    if (message.includes('order') || message.includes('track') || message.includes('delivery') || message.includes('shipping')) {
      return {
        type: 'text',
        content: "📦 **Order Tracking & Shipping Info**\n\nTo track your order, I'll need your order number. You can find it in your email confirmation.\n\n🚚 **Shipping Options:**\n• Standard (3-5 days) - FREE on orders $50+\n• Express (1-2 days) - $9.99\n• Same Day (select areas) - $19.99\n\nDo you have an order number you'd like me to track?"
      };
    }

    // Returns and support
    if (message.includes('return') || message.includes('refund') || message.includes('exchange') || message.includes('problem')) {
      return {
        type: 'text',
        content: "🔄 **Returns & Exchanges**\n\nI'm here to help make this right! Our policy:\n\n✅ 30-day return window\n✅ Free return shipping\n✅ Full refund or exchange\n✅ No questions asked\n\nWhat seems to be the issue? I can help you:\n• Start a return\n• Process an exchange\n• Troubleshoot product issues\n• Connect you with a specialist"
      };
    }

    // Payment and checkout
    if (message.includes('payment') || message.includes('checkout') || message.includes('pay') || message.includes('credit card')) {
      return {
        type: 'text',
        content: "💳 **Payment & Checkout**\n\nWe accept:\n✅ All major credit cards\n✅ PayPal\n✅ Apple Pay\n✅ Google Pay\n✅ Buy now, pay later options\n\n🔒 Your payment is 100% secure with SSL encryption.\n\nReady to checkout? I can help you review your cart or answer any payment questions!"
      };
    }

    // Size and specifications
    if (message.includes('size') || message.includes('dimensions') || message.includes('specs') || message.includes('specifications')) {
      return {
        type: 'text',
        content: "📏 **Size & Specifications**\n\nI'd be happy to help with product specifications! Which item are you interested in?\n\nFor clothing items, we offer:\n• XS, S, M, L, XL, XXL\n• Detailed size charts available\n• Free exchanges if size doesn't fit\n\nFor electronics and other items, I can provide exact dimensions, weight, and technical specs. Just let me know which product!"
      };
    }

    // Reviews and ratings
    if (message.includes('review') || message.includes('rating') || message.includes('feedback') || message.includes('quality')) {
      const topRatedProducts = productCatalog
        .filter(p => p.rating >= 4.5)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
        
      return {
        type: 'product_list',
        content: "⭐ Our highest-rated products (4.5+ stars):",
        products: topRatedProducts
      };
    }

    // Sales and promotions
    if (message.includes('sale') || message.includes('discount') || message.includes('promo') || message.includes('coupon')) {
      return {
        type: 'text',
        content: "🎉 **Current Promotions**\n\n🔥 **Flash Sale**: 20% off Electronics (ends tonight!)\n💝 **Bundle Deal**: Buy 2 clothing items, get 1 free\n🚚 **Free Shipping**: On orders over $50\n📱 **New Customer**: 15% off your first order with code WELCOME15\n\nThese deals won't last long! Want me to show you products that qualify for these offers?"
      };
    }

    // Comparison requests
    if (message.includes('compare') || message.includes('difference') || message.includes('vs') || message.includes('versus')) {
      const electronicsProducts = productCatalog.filter(p => p.category === 'Electronics').slice(0, 2);
      return {
        type: 'product_comparison',
        content: "🔍 Here's a comparison of similar products:",
        products: electronicsProducts
      };
    }

    // Wishlist functionality
    if (message.includes('wishlist') || message.includes('save for later') || message.includes('bookmark')) {
      return {
        type: 'text',
        content: "💝 **Wishlist & Save for Later**\n\nI can help you save items for later! Just say:\n• 'Add [product] to wishlist'\n• 'Save this for later'\n• 'Bookmark this item'\n\nI'll remember your saved items and can notify you about:\n🔔 Price drops\n📦 Back in stock alerts\n🎉 Special promotions\n\nWhat would you like to save?"
      };
    }

    // Advanced conversational responses
    if (message.includes('thank') || message.includes('thanks')) {
      const thankResponses = [
        `You're so welcome! 😊 I'm here whenever you need help shopping. Is there anything else I can assist you with?`,
        `My pleasure! That's what I'm here for. Feel free to ask if you need help with anything else!`,
        `Happy to help! 🌟 I love making shopping easier for you. What else can I do for you today?`
      ];
      return {
        type: 'text',
        content: thankResponses[Math.floor(Math.random() * thankResponses.length)]
      };
    }

    if (message.includes('boring') || message.includes('not interested') || message.includes('something else')) {
      return {
        type: 'text',
        content: "No worries! Let's find something that excites you! 🌟\n\nTell me more about what you're in the mood for:\n• Something for work or home?\n• A gift for someone special?\n• Looking to treat yourself?\n• Need something practical?\n\nOr just browse a completely different category - I'm here to help you discover something amazing!"
      };
    }

    // Complaint or negative sentiment
    if (message.includes('expensive') || message.includes('too much') || message.includes('costly')) {
      const budgetFriendly = productCatalog.filter(p => p.price < 50).sort((a, b) => a.price - b.price);
      return {
        type: 'product_list',
        content: "💰 I understand! Here are some budget-friendly options under $50:",
        products: budgetFriendly.slice(0, 3)
      };
    }

    // Gift suggestions
    if (message.includes('gift') || message.includes('present') || message.includes('birthday') || message.includes('anniversary')) {
      const giftProducts = productCatalog.filter(p => p.rating >= 4.5).slice(0, 3);
      return {
        type: 'product_list',
        content: "🎁 Perfect gift ideas - these are customer favorites:",
        products: giftProducts
      };
    }

    // Technical support
    if (message.includes('broken') || message.includes('not working') || message.includes('defective') || message.includes('warranty')) {
      return {
        type: 'text',
        content: "🔧 **Technical Support**\n\nOh no! I'm sorry you're having trouble. Let me help:\n\n🛠️ **Troubleshooting**: I can walk you through common fixes\n🔄 **Easy Returns**: Hassle-free if it's defective\n🛡️ **Warranty**: All electronics come with 1-year warranty\n👨‍💻 **Live Support**: I can connect you with a technical specialist\n\nWhat product are you having issues with? I'll get this sorted for you right away!"
      };
    }

    // Default responses with personality
    const defaultResponses = [
      `I'm not quite sure about that, but I'm eager to help! Could you tell me more about what you're looking for? I can help with product searches, pricing, stock checks, recommendations, and much more! 🛍️`,
      `Hmm, let me think of the best way to help you with that! I specialize in helping customers find products, check availability, compare options, and make great purchasing decisions. What specifically are you interested in? 🤔`,
      `That's an interesting question! While I focus on helping with shopping and product inquiries, I'm always learning. Try asking me about our products, deals, categories, or let me help you find something specific! What can I show you? ✨`
    ];
    
    return {
      type: 'text',
      content: defaultResponses[Math.floor(Math.random() * defaultResponses.length)]
    };
  };

  // Connect to socket on component mount
  useEffect(() => {
    socket.current = io('http://localhost:8000', {
      withCredentials: true,
    });
    
    socket.current.on('connect', () => {
      console.log('Connected to socket server');
      
      if (currentUser && currentUser._id) {
        socket.current.emit('register_user', {
          _id: currentUser._id,
          hospital_ID: currentUser.hospitalId
        });
      }
    });
    
    socket.current.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });
    
    socket.current.on('receive_message', (data) => {
      if (selectedConversation && selectedConversation._id === data.senderId) {
        setMessages(prev => [...prev, data]);
        
        socket.current.emit('mark_read', {
          senderId: data.senderId
        });
      }
      
      updateConversationWithMessage(data);
    });
    
    socket.current.on('user_status_change', (data) => {
      setOnlineUsers(prev => ({
        ...prev,
        [data.userId]: data.status === 'Online'
      }));
      
      setConversations(prev => 
        prev.map(conv => 
          conv.staff._id === data.userId 
            ? {
                ...conv,
                staff: {
                  ...conv.staff,
                  status: data.status,
                  lastSeen: data.lastSeen
                }
              }
            : conv
        )
      );
    });
    
    socket.current.on('user_typing', (data) => {
      if (selectedConversation && selectedConversation._id === data.senderId) {
        setTyping(prev => ({
          ...prev,
          [data.senderId]: data.typing
        }));
      }
    });
    
    socket.current.on('messages_read', (data) => {
      if (selectedConversation && selectedConversation._id === data.receiverId) {
        setMessages(prev => 
          prev.map(msg => 
            msg.sender._id === currentUser._id && !msg.read
              ? { ...msg, read: true, readAt: new Date() }
              : msg
          )
        );
      }
    });
    
    return () => {
      socket.current.disconnect();
    };
  }, [currentUser, selectedConversation]);
  
  useEffect(() => {
    fetchConversations();
  }, []);
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/chat/conversations', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch conversations');
      }
      
      const data = await response.json();
      
      // Add e-commerce bot to conversations
      const conversationsWithBot = [
        {
          staff: ecommerceBot,
          lastMessage: {
            content: "Hey! 👋 I'm Maya, your shopping assistant. Ready to find something amazing?",
            createdAt: new Date()
          },
          unreadCount: 0
        },
        ...data
      ];
      
      setConversations(conversationsWithBot);
      
      const onlineStatus = {};
      conversationsWithBot.forEach(conv => {
        onlineStatus[conv.staff._id] = conv.staff.status === 'Online';
      });
      setOnlineUsers(onlineStatus);
      
      setLoading(false);
    } catch (error) {
      console.error('Error fetching conversations:', error);
      setLoading(false);
    }
  };
  
  const fetchMessages = async (userId) => {
    try {
      setLoadingMessages(true);
      
      // Handle bot conversation
      if (userId === 'ecommerce-bot') {
        const welcomeMessages = [
          {
            _id: 'welcome-msg-1',
            content: "Hey there! 👋 I'm Maya, your personal shopping assistant!",
            sender: ecommerceBot,
            receiver: currentUser._id,
            createdAt: new Date(Date.now() - 2000),
            read: true,
            isBot: true
          },
          {
            _id: 'welcome-msg-2',
            content: "I'm here to help you discover amazing products, find the best deals, and make your shopping experience fantastic! ✨\n\nI can help you with:\n🔍 Finding specific products\n💰 Checking prices and deals\n📦 Stock availability\n⭐ Personalized recommendations\n🛒 Managing your cart\n\nWhat are you looking for today?",
            sender: ecommerceBot,
            receiver: currentUser._id,
            createdAt: new Date(Date.now() - 1000),
            read: true,
            isBot: true
          }
        ];
        setMessages(welcomeMessages);
        setLoadingMessages(false);
        return;
      }
      
      const response = await fetch(`http://localhost:8000/api/chat/messages/${userId}`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch messages');
      }
      
      const data = await response.json();
      setMessages(data.messages);
      setLoadingMessages(false);
      
      setConversations(prev => 
        prev.map(conv => 
          conv.staff._id === userId 
            ? { ...conv, unreadCount: 0 }
            : conv
        )
      );
    } catch (error) {
      console.error('Error fetching messages:', error);
      setLoadingMessages(false);
    }
  };
  
  const selectConversation = (conversation) => {
    setSelectedConversation(conversation.staff);
    fetchMessages(conversation.staff._id);
    
    if (conversation.unreadCount > 0 && conversation.staff._id !== 'ecommerce-bot') {
      markMessagesAsRead(conversation.staff._id);
    }
  };
  
  const markMessagesAsRead = async (senderId) => {
    try {
      await fetch(`http://localhost:8000/api/chat/read/${senderId}`, {
        method: 'POST',
        credentials: 'include'
      });
      
      socket.current.emit('mark_read', {
        senderId
      });
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };
  
  const sendMessage = async (e) => {
    if (e) e.preventDefault();
    
    if (!newMessage.trim() || !selectedConversation) return;
    
    try {
      const tempId = Date.now().toString();
      const userMessage = {
        _id: tempId,
        content: newMessage,
        sender: {
          _id: currentUser._id,
          name: currentUser.name,
          avatar: currentUser.avatar
        },
        receiver: selectedConversation._id,
        createdAt: new Date(),
        read: false,
        isTemp: true
      };
      
      setMessages(prev => [...prev, userMessage]);
      const messageContent = newMessage;
      setNewMessage('');
      
      // Handle bot conversation
      if (selectedConversation._id === 'ecommerce-bot') {
        const botResponse = await getBotResponse(messageContent, botContext);
        
        const botMessage = {
          _id: Date.now() + 1,
          content: botResponse.content,
          sender: ecommerceBot,
          receiver: currentUser._id,
          createdAt: new Date(),
          read: true,
          isBot: true,
          messageType: botResponse.type,
          products: botResponse.products,
          categories: botResponse.categories,
          product: botResponse.product,
          cart: botResponse.cart,
          total: botResponse.total
        };
        
        setMessages(prev => [...prev, botMessage]);
        return;
      }
      
      // Handle regular user conversation
      const messageData = {
        receiverId: selectedConversation._id,
        content: messageContent
      };
      
      socket.current.emit('send_message', {
        messageId: tempId,
        senderId: currentUser._id,
        receiverId: selectedConversation._id,
        content: messageContent,
        sender: {
          _id: currentUser._id,
          name: currentUser.name,
          avatar: currentUser.avatar
        }
      });
      
      const response = await fetch('http://localhost:8000/api/chat/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(messageData), 
        credentials: 'include' 
      });
      
      if (!response.ok) {
        throw new Error('Failed to send message');
      }
      
      const sentMessage = await response.json();
      
      setMessages(prev => 
        prev.map(msg => msg._id === tempId ? sentMessage : msg)
      );
      
      updateConversationWithMessage(sentMessage);
      handleStopTyping();
      setShowEmojiPicker(false);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };
  
  const updateConversationWithMessage = (message) => {
    setConversations(prev => {
      const newConversations = [...prev];
      
      const senderId = message.sender._id || message.sender;
      const receiverId = message.receiver || message.receiverId;
      
      const targetId = senderId === currentUser._id ? receiverId : senderId;
      
      const conversationIndex = newConversations.findIndex(
        c => c.staff._id === targetId
      );
      
      if (conversationIndex !== -1) {
        const updatedConversation = { ...newConversations[conversationIndex] };
        updatedConversation.lastMessage = message;
        
        if (senderId !== currentUser._id) {
          if (!selectedConversation || selectedConversation._id !== senderId) {
            updatedConversation.unreadCount = (updatedConversation.unreadCount || 0) + 1;
          }
        }
        
        newConversations.splice(conversationIndex, 1);
        newConversations.unshift(updatedConversation);
      }
      
      return newConversations;
    });
  };
  
  const handleTyping = () => {
    if (!selectedConversation || selectedConversation._id === 'ecommerce-bot') return;
    
    socket.current.emit('typing', {
      receiverId: selectedConversation._id,
      typing: true
    });
    
    if (typingTimeout) {
      clearTimeout(typingTimeout);
    }
    
    const timeout = setTimeout(handleStopTyping, 2000);
    setTypingTimeout(timeout);
  };
  
  const handleStopTyping = () => {
    if (!selectedConversation || selectedConversation._id === 'ecommerce-bot') return;
    
    socket.current.emit('typing', {
      receiverId: selectedConversation._id,
      typing: false
    });
  };
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  const formatMessageTime = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const addEmoji = (emoji) => {
    setNewMessage(prev => prev + emoji);
  };
  
  const emojis = ['😊', '😂', '👍', '❤️', '🙏', '👋', '🎉', '😍', '🤔', '😢', '😮', '👏', '🔥', '✅', '⭐', '🤝', '🙌', '🫂'];
  
  const toggleEmojiPicker = () => {
    setShowEmojiPicker(!showEmojiPicker);
  };

  // Enhanced Product Card Component
  const ProductCard = ({ product, isComparison = false }) => (
    <div className={`bg-white border border-gray-200 rounded-xl p-4 m-2 ${isComparison ? 'max-w-md' : 'max-w-sm'} shadow-sm hover:shadow-md transition-shadow`}>
      <div className="relative">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-40 object-cover rounded-lg mb-3"
        />
        {product.originalPrice && product.originalPrice > product.price && (
          <span className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 text-xs font-bold rounded-full">
            SALE
          </span>
        )}
        <div className="absolute top-2 right-2 flex items-center bg-white bg-opacity-90 rounded-full px-2 py-1">
          <span className="text-yellow-500 text-sm">⭐</span>
          <span className="text-xs font-medium ml-1">{product.rating}</span>
        </div>
      </div>
      
      <h4 className="font-semibold text-gray-800 mb-2">{product.name}</h4>
      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{product.description}</p>
      
      <div className="flex justify-between items-center mb-3">
        <div className="flex flex-col">
          <span className="text-lg font-bold text-[#00A272]">${product.price}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-xs text-gray-500 line-through">${product.originalPrice}</span>
          )}
        </div>
        <span className={`px-2 py-1 text-xs rounded-full font-medium ${
          product.inStock 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {product.inStock ? `${product.stockCount} left` : 'Out of Stock'}
        </span>
      </div>
      
      <div className="text-xs text-gray-500 mb-3">
        ⭐ {product.rating} ({product.reviews} reviews)
      </div>
      
      {product.features && (
        <div className="mb-3">
          <p className="text-xs font-medium text-gray-700 mb-1">Key Features:</p>
          <div className="flex flex-wrap gap-1">
            {product.features.slice(0, 2).map((feature, index) => (
              <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                {feature}
              </span>
            ))}
          </div>
        </div>
      )}
      
      <div className="flex gap-2">
        <button 
          onClick={() => setNewMessage(`Tell me more about ${product.name}`)}
          className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors"
        >
          Details
        </button>
        <button 
          onClick={() => setNewMessage(`Add ${product.name} to cart`)}
          className="flex-1 bg-[#00A272] text-white py-2 rounded-lg text-sm hover:bg-[#008F64] transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );

  // Category Card Component
  const CategoryCard = ({ category }) => (
    <div 
      onClick={() => setNewMessage(`Show me ${category.name} products`)}
      className="bg-white border border-gray-200 rounded-lg p-4 m-2 cursor-pointer hover:bg-gray-50 hover:border-[#00A272] transition-all"
    >
      <div className="text-center">
        <div className="text-3xl mb-2">{category.emoji}</div>
        <h4 className="font-semibold text-gray-800">{category.name}</h4>
        <p className="text-sm text-gray-500">{category.count} products</p>
      </div>
    </div>
  );

  // Product Detail Component
  const ProductDetail = ({ product }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-6 m-2 max-w-lg shadow-lg">
      <div className="relative mb-4">
        <img 
          src={product.image} 
          alt={product.name}
          className="w-full h-48 object-cover rounded-lg"
        />
        {product.originalPrice && product.originalPrice > product.price && (
          <span className="absolute top-3 left-3 bg-red-500 text-white px-3 py-1 text-sm font-bold rounded-full">
            {Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)}% OFF
          </span>
        )}
      </div>
      
      <h3 className="text-xl font-bold text-gray-800 mb-2">{product.name}</h3>
      <p className="text-gray-600 mb-4">{product.description}</p>
      
      <div className="flex justify-between items-center mb-4">
        <div>
          <span className="text-2xl font-bold text-[#00A272]">${product.price}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="text-lg text-gray-500 line-through ml-2">${product.originalPrice}</span>
          )}
        </div>
        <div className="flex items-center">
          <span className="text-yellow-500 mr-1">⭐</span>
          <span className="font-medium">{product.rating}</span>
          <span className="text-gray-500 text-sm ml-1">({product.reviews} reviews)</span>
        </div>
      </div>
      
      <div className="mb-4">
        <h4 className="font-semibold text-gray-800 mb-2">Features:</h4>
        <ul className="space-y-1">
          {product.features.map((feature, index) => (
            <li key={index} className="text-sm text-gray-600 flex items-center">
              <span className="text-green-500 mr-2">✓</span>
              {feature}
            </li>
          ))}
        </ul>
      </div>
      
      <div className="flex items-center justify-between mb-4">
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
          product.inStock 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {product.inStock ? `✅ In Stock (${product.stockCount} available)` : '❌ Out of Stock'}
        </span>
      </div>
      
      {!product.inStock && product.expectedRestock && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="text-blue-800 text-sm">
            📅 Expected back in stock: {new Date(product.expectedRestock).toLocaleDateString()}
          </p>
        </div>
      )}
      
      <div className="flex gap-2">
        <button 
          onClick={() => setNewMessage(`Add ${product.name} to cart`)}
          className={`flex-1 py-3 rounded-lg font-medium transition-colors ${
            product.inStock 
              ? 'bg-[#00A272] text-white hover:bg-[#008F64]'
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
          }`}
          disabled={!product.inStock}
        >
          {product.inStock ? 'Add to Cart' : 'Notify When Available'}
        </button>
        <button 
          onClick={() => setNewMessage(`Add ${product.name} to wishlist`)}
          className="px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          💝
        </button>
      </div>
    </div>
  );

  // Cart Summary Component
  const CartSummary = ({ cart, total }) => (
    <div className="bg-white border border-gray-200 rounded-xl p-4 m-2 max-w-md shadow-lg">
      <h3 className="font-bold text-gray-800 mb-3 flex items-center">
        🛒 Your Cart ({cart.length} items)
      </h3>
      
      {cart.map((item, index) => (
        <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
          <div className="flex-1">
            <p className="font-medium text-sm">{item.name}</p>
            <p className="text-xs text-gray-500">Qty: {item.quantity}</p>
          </div>
          <span className="font-semibold text-[#00A272]">${(item.price * item.quantity).toFixed(2)}</span>
        </div>
      ))}
      
      <div className="border-t border-gray-200 pt-3 mt-3">
        <div className="flex justify-between items-center mb-3">
          <span className="font-bold">Total:</span>
          <span className="font-bold text-lg text-[#00A272]">${total.toFixed(2)}</span>
        </div>
        
        <button 
          onClick={() => setNewMessage('Proceed to checkout')}
          className="w-full bg-[#00A272] text-white py-2 rounded-lg font-medium hover:bg-[#008F64] transition-colors"
        >
          Checkout Now
        </button>
      </div>
    </div>
  );
  
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-300 flex flex-col bg-white">
        <div className="p-4 border-b border-gray-300 bg-[#00A272] text-white">
          <div className="relative">
            <input
              type="text"
              placeholder="Search conversations..."
              className="w-full px-4 py-2 pl-10 bg-white bg-opacity-20 rounded-full text-white placeholder-white placeholder-opacity-75 focus:outline-none focus:bg-white focus:text-gray-800 focus:placeholder-gray-400"
            />
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 absolute left-3 top-2.5 text-white pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>
        
        {/* Conversations list */}
        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-24 p-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#00A272]"></div>
            </div>
          ) : conversations.length === 0 ? (
            <div className="text-center p-4 text-gray-500">
              No conversations yet
            </div>
          ) : (
            conversations.map((conversation) => (
              <div
                key={conversation.staff._id}
                className={`flex items-center p-3 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors ${
                  selectedConversation && selectedConversation._id === conversation.staff._id
                    ? 'bg-[#00A272] bg-opacity-10 border-l-4 border-l-[#00A272]'
                    : ''
                }`}
                onClick={() => selectConversation(conversation)}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                    {conversation.staff.isBot ? (
                      <div className="bg-gradient-to-br from-[#00A272] via-[#00B87C] to-[#008F64] w-full h-full flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                    ) : conversation.staff.avatar ? (
                      <img
                        src={conversation.staff.avatar}
                        alt={conversation.staff.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xl font-medium text-gray-700">
                        {conversation.staff.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      onlineUsers[conversation.staff._id] ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                  ></span>
                </div>
                <div className="ml-3 flex-1">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center">
                      <h3 className="font-medium text-gray-900">{conversation.staff.name}</h3>
                      {conversation.staff.isBot && (
                        <span className="ml-2 px-2 py-0.5 text-xs bg-gradient-to-r from-[#00A272] to-[#008F64] text-white rounded-full font-medium">
                          AI
                        </span>
                      )}
                    </div>
                    {conversation.lastMessage && (
                      <span className="text-xs text-gray-500">
                        {formatMessageTime(conversation.lastMessage.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-gray-500 truncate">
                      {conversation.staff.isBot && conversation.staff.title && (
                        <span className="text-[#00A272] font-medium">{conversation.staff.title} • </span>
                      )}
                      {conversation.lastMessage ? conversation.lastMessage.content : 'Start a conversation'}
                    </p>
                    {conversation.unreadCount > 0 && (
                      <span className="bg-[#00A272] text-white text-xs rounded-full px-2 py-1 ml-2 animate-pulse">
                        {conversation.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
      
      {/* Chat area */}
      <div className="flex-1 flex flex-col bg-white">
        {selectedConversation ? (
          <>
            {/* Chat header */}
            <div className="px-6 py-4 border-b border-gray-300 flex items-center justify-between bg-gradient-to-r from-white to-gray-50">
              <div className="flex items-center">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
                    {selectedConversation.isBot ? (
                      <div className="bg-gradient-to-br from-[#00A272] via-[#00B87C] to-[#008F64] w-full h-full flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                      </div>
                    ) : selectedConversation.avatar ? (
                      <img
                        src={selectedConversation.avatar}
                        alt={selectedConversation.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-lg font-medium text-gray-700">
                        {selectedConversation.name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <span
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      onlineUsers[selectedConversation._id] ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                    }`}
                  ></span>
                </div>
                <div className="ml-4">
                  <div className="flex items-center">
                    <h3 className="font-semibold text-gray-900">{selectedConversation.name}</h3>
                    {selectedConversation.isBot && (
                      <span className="ml-2 px-2 py-1 text-xs bg-gradient-to-r from-[#00A272] to-[#008F64] text-white rounded-full font-medium">
                        AI Assistant
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    {selectedConversation.isBot 
                      ? `${selectedConversation.title} • Always available to help` 
                      : onlineUsers[selectedConversation._id] 
                        ? 'Online' 
                        : selectedConversation.lastSeen 
                          ? <span>Last seen <TimeAgo date={selectedConversation.lastSeen} /></span> 
                          : 'Offline'}
                  </p>
                </div>
              </div>
              {!selectedConversation.isBot && (
                <div className="flex items-center">
                  <button className="p-2 rounded-full hover:bg-gray-100 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </button>
                  <button className="p-2 rounded-full hover:bg-gray-100 ml-2 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
              )}
            </div>

            {/* Messages area */}
            <div className="flex-1 p-6 overflow-y-auto bg-gradient-to-b from-gray-50 to-white">
              {loadingMessages ? (
                <div className="flex items-center justify-center h-24">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-[#00A272]"></div>
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center py-10">
                  <div className="bg-gray-200 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <p className="text-gray-500">No messages yet. Start the conversation!</p>
                </div>
              ) : (
                <>
                  {messages.map((message, index) => (
                    <div
                      key={message._id}
                      className={`flex mb-6 ${
                        message.sender._id === currentUser._id ? 'justify-end' : 'justify-start'
                      }`}
                    >
                      <div className={`flex items-end max-w-4xl ${message.sender._id === currentUser._id ? 'flex-row-reverse' : ''}`}>
                        {/* Avatar */}
                        {message.sender._id !== currentUser._id && (
                          index === 0 || messages[index - 1].sender._id !== message.sender._id ? (
                          <div className="w-10 h-10 rounded-full bg-gray-300 flex-shrink-0 overflow-hidden">
                            {message.sender.isBot ? (
                              <div className="bg-gradient-to-br from-[#00A272] via-[#00B87C] to-[#008F64] w-full h-full flex items-center justify-center">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                                </svg>
                              </div>
                            ) : message.sender.avatar ? (
                            <img 
                              src={message.sender.avatar} 
                              alt={message.sender.name} 
                              className="w-full h-full object-cover"
                            />
                            ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {message.sender.name.charAt(0)}
                            </div>
                            )}
                          </div>
                          ) : <div className="w-10 flex-shrink-0"></div>
                        )}

                        {/* Message content */}
                        <div className={`mx-3 ${message.sender._id === currentUser._id ? 'max-w-md' : 'max-w-full'}`}>
                          {/* Bot name indicator */}
                          {message.sender.isBot && (index === 0 || messages[index - 1].sender._id !== message.sender._id) && (
                            <div className="mb-1 flex items-center">
                              <span className="text-xs font-medium text-[#00A272]">{message.sender.name}</span>
                              <span className="ml-1 text-xs text-gray-500">AI Assistant</span>
                            </div>
                          )}
                          
                          <div
                            className={`rounded-2xl px-4 py-3 ${
                            message.sender._id === currentUser._id
                              ? 'bg-[#00A272] text-white shadow-lg'
                              : message.sender.isBot
                                ? 'bg-gradient-to-r from-gray-50 to-white border border-gray-200 shadow-sm'
                                : 'bg-white border border-gray-200 shadow-sm'
                            }`}
                          >
                            <p className={`whitespace-pre-wrap break-words ${
                              message.sender._id === currentUser._id ? 'text-white' : 'text-gray-800'
                            }`}>
                              {message.content}
                            </p>
                            <div className="flex justify-end items-center mt-2">
                              <span className={`text-xs ${
                                message.sender._id === currentUser._id ? 'text-white text-opacity-80' : 'text-gray-500'
                              }`}>
                                {formatMessageTime(message.createdAt)}
                              </span>
                              {message.sender._id === currentUser._id && !message.isBot && (
                                <span className="ml-1">
                                  {message.read ? (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                    </svg>
                                  ) : (
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 text-white text-opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                                    </svg>
                                  )}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Enhanced content displays */}
                          {message.messageType === 'product_list' && message.products && (
                            <div className="flex flex-wrap mt-3">
                              {message.products.map(product => (
                                <ProductCard key={product.id} product={product} />
                              ))}
                            </div>
                          )}
                          
                          {message.messageType === 'category_list' && message.categories && (
                            <div className="flex flex-wrap mt-3">
                              {message.categories.map(category => (
                                <CategoryCard key={category.name} category={category} />
                              ))}
                            </div>
                          )}
                          
                          {message.messageType === 'product_detail' && message.product && (
                            <div className="mt-3">
                              <ProductDetail product={message.product} />
                            </div>
                          )}
                          
                          {message.messageType === 'cart_summary' && message.cart && (
                            <div className="mt-3">
                              <CartSummary cart={message.cart} total={message.total} />
                            </div>
                          )}
                          
                          {message.messageType === 'product_comparison' && message.products && (
                            <div className="mt-3">
                              <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-lg">
                                <h3 className="font-bold text-gray-800 mb-3">🔍 Product Comparison</h3>
                                <div className="flex flex-wrap gap-4">
                                  {message.products.map(product => (
                                    <ProductCard key={product.id} product={product} isComparison={true} />
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Bot typing indicator */}
                  {botTyping && selectedConversation._id === 'ecommerce-bot' && (
                    <div className="flex mb-4 justify-start">
                      <div className="flex items-end">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00A272] via-[#00B87C] to-[#008F64] flex-shrink-0 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                          </svg>
                        </div>
                        <div className="mx-3 px-4 py-3 bg-gradient-to-r from-gray-50 to-white border border-gray-200 rounded-2xl shadow-sm">
                          <div className="flex items-center space-x-1">
                            <span className="text-sm text-gray-600">Maya is thinking</span>
                            <div className="flex space-x-1 ml-2">
                              <div className="w-2 h-2 bg-[#00A272] rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-[#00A272] rounded-full animate-bounce delay-75"></div>
                              <div className="w-2 h-2 bg-[#00A272] rounded-full animate-bounce delay-150"></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  {/* Regular typing indicator */}
                  {typing[selectedConversation._id] && !selectedConversation.isBot && (
                    <div className="flex mb-4 justify-start">
                      <div className="flex items-end">
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex-shrink-0 overflow-hidden">
                          {selectedConversation.avatar ? (
                            <img 
                              src={selectedConversation.avatar} 
                              alt={selectedConversation.name} 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              {selectedConversation.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="mx-3 px-4 py-3 bg-white border border-gray-200 rounded-2xl shadow-sm">
                          <div className="flex space-x-1">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Enhanced Input area */}
            <div className="p-4 border-t border-gray-300 bg-white">
              {/* Smart Quick Actions for bot */}
              {selectedConversation.isBot && (
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <button 
                      onClick={() => setNewMessage('Show me trending products')}
                      className="px-4 py-2 bg-gradient-to-r from-[#00A272] to-[#008F64] text-white rounded-full text-sm hover:shadow-md transition-all"
                    >
                      🔥 Trending
                    </button>
                    <button 
                      onClick={() => setNewMessage('Any deals or sales?')}
                      className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full text-sm hover:shadow-md transition-all"
                    >
                      💰 Deals
                    </button>
                    <button 
                      onClick={() => setNewMessage('Show me electronics')}
                      className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-full text-sm hover:shadow-md transition-all"
                    >
                      📱 Electronics
                    </button>
                    <button 
                      onClick={() => setNewMessage('I need gift ideas')}
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-full text-sm hover:shadow-md transition-all"
                    >
                      🎁 Gifts
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button 
                      onClick={() => setNewMessage('Check my cart')}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                    >
                      🛒 Cart
                    </button>
                    <button 
                      onClick={() => setNewMessage('Track my order')}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                    >
                      📦 Orders
                    </button>
                    <button 
                      onClick={() => setNewMessage('I need help with returns')}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                    >
                      🔄 Returns
                    </button>
                    <button 
                      onClick={() => setNewMessage('What can you help me with?')}
                      className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm hover:bg-gray-200 transition-colors"
                    >
                      ❓ Help
                    </button>
                  </div>
                </div>
              )}
              
              <form onSubmit={sendMessage} className="flex items-center">
                <button 
                  type="button"
                  onClick={toggleEmojiPicker}
                  className="p-2 text-gray-500 hover:text-gray-700 focus:outline-none transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </button>
                
                {selectedConversation.isBot && (
                  <button 
                    type="button"
                    onClick={() => setNewMessage('🛒')}
                    className="p-2 text-gray-500 hover:text-gray-700 focus:outline-none transition-colors"
                    title="Cart"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4m0 0L7 13m0 0l-2.5 2.5M7 13l2.5 2.5m6 0L19 19H7m4-6h.01" />
                    </svg>
                  </button>
                )}
                
                <input
                  type="text"
                  placeholder={
                    selectedConversation.isBot 
                      ? "Ask Maya about products, deals, or anything..." 
                      : "Type a message"
                  }
                  className="flex-1 py-3 px-4 bg-gray-50 rounded-full focus:outline-none focus:ring-2 focus:ring-[#00A272] focus:bg-white mx-3 transition-all"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleTyping}
                />
                
                <button
                  type="submit"
                  className="p-3 bg-gradient-to-r from-[#00A272] to-[#008F64] text-white rounded-full hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#00A272] focus:ring-opacity-50 transition-all"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </form>
              
              {/* Enhanced emoji picker */}
              {showEmojiPicker && (
                <div className="bg-white border border-gray-200 rounded-xl shadow-xl mt-3 p-4 absolute bottom-20 left-4 z-10">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Add Emoji</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {emojis.map((emoji, index) => (
                      <button
                        key={index}
                        className="text-2xl p-2 hover:bg-gray-100 rounded-lg focus:outline-none transition-colors"
                        onClick={() => addEmoji(emoji)}
                        type="button"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full bg-gradient-to-b from-gray-50 to-white">
            <div className="bg-gradient-to-br from-[#00A272] to-[#008F64] rounded-full w-24 h-24 flex items-center justify-center mb-6 shadow-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-700 mb-3">Welcome to Your Messages</h3>
            <p className="text-gray-500 text-center max-w-md px-4 mb-6">
              Select a conversation from the sidebar to start chatting. Try our AI Shopping Assistant Maya for instant product help!
            </p>
            <div className="flex gap-4">
              <div className="text-center">
                <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600 font-medium">Team Chat</p>
              </div>
              <div className="text-center">
                <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <p className="text-sm text-gray-600 font-medium">AI Assistant</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;
