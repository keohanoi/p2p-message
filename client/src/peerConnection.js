const configuration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };

class PeerConnection {
  constructor(onDataChannelMessage, onDataChannelOpen) {
    this.pc = new RTCPeerConnection(configuration);
    this.dataChannel = null;
    this.onDataChannelMessage = onDataChannelMessage;
    this.onDataChannelOpen = onDataChannelOpen;

    this.pc.onicecandidate = (event) => {
      if (event.candidate && this.onIceCandidate) {
        this.onIceCandidate(event.candidate);
      }
    };

    this.pc.ondatachannel = (event) => {
      this.dataChannel = event.channel;
      this.setupDataChannel();
    };
  }

  setupDataChannel() {
    if (!this.dataChannel) return;
    this.dataChannel.onopen = () => {
      if (this.onDataChannelOpen) this.onDataChannelOpen();
    };
    this.dataChannel.onmessage = (event) => {
      if (this.onDataChannelMessage) this.onDataChannelMessage(event.data);
    };
  }

  createDataChannel() {
    this.dataChannel = this.pc.createDataChannel('chat');
    this.setupDataChannel();
  }

  async createOffer() {
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    return offer;
  }

  async createAnswer(offer) {
    await this.pc.setRemoteDescription(offer);
    const answer = await this.pc.createAnswer();
    await this.pc.setLocalDescription(answer);
    return answer;
  }

  async addAnswer(answer) {
    await this.pc.setRemoteDescription(answer);
  }

  async addIceCandidate(candidate) {
    await this.pc.addIceCandidate(candidate);
  }

  send(message) {
    if (this.dataChannel && this.dataChannel.readyState === 'open') {
      this.dataChannel.send(message);
    }
  }
}

export default PeerConnection;
