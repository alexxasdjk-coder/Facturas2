import{a as u,b as n}from"./chunk-SMKP3ADF.js";import{V as d,a as s,b as c}from"./chunk-B4G6WYMR.js";var p=class o{static _supabase;cacheFormulario=null;get supabase(){return o._supabase||(o._supabase=u(n.supabaseUrl,n.supabaseKey)),o._supabase}async obtenerTodasLasFacturas(){let{data:r,error:e}=await this.supabase.from("facturacion").select(`
        id_facturacion,
        id_pedido,
        id_tipo_facturacion,
        uuid_sat,
        fecha_timbrado,
        estatus_sat,
        pedidos (folio_pedido, fecha_pedido)
      `).order("id_facturacion",{ascending:!1});if(e)throw e;return(r||[]).map(a=>c(s({},a),{pedidos:Array.isArray(a.pedidos)?a.pedidos[0]:a.pedidos}))}async obtenerDetalleFactura(r){let{data:e,error:a}=await this.supabase.from("facturacion").select(`
        *,
        pedidos (
          folio_pedido,
          fecha_pedido,
          clientes (
            codigo_interno,
            personas (nombres, apellido_paterno, apellido_materno, correo),
            datos_fiscales (rfc)
          ),
          detalles_pedidos (
            cantidad,
            productos (nombre, precio_base)
          )
        ),
        tipos_facturacion (*)
      `).eq("id_facturacion",r).single();if(a)throw a;return e}async obtenerDatosParaFormulario(r=!1){if(this.cacheFormulario&&!r)return this.cacheFormulario;let[e,a,t]=await Promise.all([this.supabase.from("pedidos").select("id_pedido, folio_pedido"),this.supabase.from("facturacion").select("id_pedido"),this.supabase.from("tipos_facturacion").select("*")]);if(e.error)throw e.error;if(a.error)throw a.error;if(t.error)throw t.error;let l=new Set(a.data?.map(i=>i.id_pedido)||[]),f=e.data?.filter(i=>!l.has(i.id_pedido))||[];return this.cacheFormulario={pedidosPendientes:f,tiposFacturacion:t.data||[]},this.cacheFormulario}async registrarFactura(r){let{data:e,error:a}=await this.supabase.from("facturacion").insert(c(s({},r),{estatus_sat:"Pendiente"})).select().single();if(a)throw a;return this.cacheFormulario=null,e}static \u0275fac=function(e){return new(e||o)};static \u0275prov=d({token:o,factory:o.\u0275fac,providedIn:"root"})};export{p as a};
