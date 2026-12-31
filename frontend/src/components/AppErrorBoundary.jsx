import {Component} from 'react';
import CatalogDiagnostics from './CatalogDiagnostics';
import {recordDiagnostic} from '../services/catalogDiagnostics';

export default class AppErrorBoundary extends Component {
  state={failed:false,ready:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){recordDiagnostic('RENDER-001','screen');this.setState({ready:true});}
  render(){return this.state.failed?(this.state.ready?<CatalogDiagnostics fatal/>:<p role="alert">RENDER-001</p>):this.props.children;}
}
